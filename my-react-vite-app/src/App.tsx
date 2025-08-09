import React, { useState } from "react";
import "./index.css";

type Player = "X" | "O" | null;

const SIZE = 15;
const WIN_COUNT = 5;

function indexOf(row: number, col: number) {
  return row * SIZE + col;
}

function coordsFromIndex(i: number) {
  return { row: Math.floor(i / SIZE), col: i % SIZE };
}

/**
 * Kiểm tra thắng khi vừa đi tại ô `lastIndex`.
 * Trả về mảng chỉ số (length >= WIN_COUNT) nếu có đường thắng, hoặc null nếu chưa thắng.
 */
function getWinningLine(board: Player[], lastIndex: number | null): number[] | null {
  if (lastIndex === null) return null;
  const player = board[lastIndex];
  if (!player) return null;

  const { row: r0, col: c0 } = coordsFromIndex(lastIndex);

  const directions = [
    { dr: 0, dc: 1 },   // hàng ngang
    { dr: 1, dc: 0 },   // cột
    { dr: 1, dc: 1 },   // chéo chính
    { dr: 1, dc: -1 },  // chéo phụ
  ];

  for (const { dr, dc } of directions) {
    const line = [lastIndex];

    // mở rộng + hướng
    let r = r0 + dr, c = c0 + dc;
    while (r >= 0 && r < SIZE && c >= 0 && c < SIZE && board[indexOf(r, c)] === player) {
      line.push(indexOf(r, c));
      r += dr; c += dc;
    }

    // mở rộng - hướng
    r = r0 - dr; c = c0 - dc;
    while (r >= 0 && r < SIZE && c >= 0 && c < SIZE && board[indexOf(r, c)] === player) {
      line.unshift(indexOf(r, c));
      r -= dr; c -= dc;
    }

    if (line.length >= WIN_COUNT) {
      // nếu dài hơn WIN_COUNT, ta có thể trả về toàn bộ đoạn liên tiếp (tốt), hoặc cắt ra 5.
      //  trả về toàn bộ đoạn để highlight.
      return line;
    }
  }

  return null;
}

export default function App() {
  const [board, setBoard] = useState<Player[]>(Array(SIZE * SIZE).fill(null));
  const [turn, setTurn] = useState<Player>("X");
  const [lastMove, setLastMove] = useState<number | null>(null);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);

  function handleClick(i: number) {
    if (board[i] || winningLine) return; // không cho đi lên ô đã có, hoặc đã có người thắng
    const newBoard = board.slice();
    newBoard[i] = turn;
    setBoard(newBoard);
    setLastMove(i);

    // kiểm tra thắng
    const win = getWinningLine(newBoard, i);
    if (win) {
      setWinningLine(win);
    } else {
      setTurn(turn === "X" ? "O" : "X");
    }
  }

  function reset() {
    setBoard(Array(SIZE * SIZE).fill(null));
    setTurn("X");
    setLastMove(null);
    setWinningLine(null);
  }

  return (
    <div className="app">
      <h1>Cờ Caro — {SIZE}×{SIZE}</h1>
      <div className="controls">
        <div>Lượt: <strong>{winningLine ? (board[winningLine[0]]) + " thắng!" : (turn || "-")}</strong></div>
        <div className=
