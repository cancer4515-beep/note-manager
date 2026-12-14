
import "server-only";

import type { ResultSetHeader, RowDataPacket } from "mysql2";
import pool from "@/lib/db";
import type { Note } from "@/types/note";

interface NoteRow extends RowDataPacket {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  userId: string;
}

// Lấy tất cả ghi chú của một tài khoản
export async function getNotesByUserId(
  userId: string,
): Promise<Note[]> {
  const [rows] = await pool.execute<NoteRow[]>(
    `SELECT id, title, content, createdAt, userId
     FROM notes
     WHERE userId = ?
     ORDER BY id DESC`,
    [userId],
  );

  return rows;
}

// Lấy một ghi chú theo ID và ID chủ sở hữu
export async function getNoteByIdAndUserId(
  id: number,
  userId: string,
): Promise<Note | null> {
  const [rows] = await pool.execute<NoteRow[]>(
    `SELECT id, title, content, createdAt, userId
     FROM notes
     WHERE id = ? AND userId = ?
     LIMIT 1`,
    [id, userId],
  );

  return rows[0] ?? null;
}

// Tạo ghi chú mới
export async function createNote(
  title: string,
  content: string,
  userId: string,
): Promise<Note> {
  const createdAt = new Date().toISOString();

  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO notes (title, content, createdAt, userId)
     VALUES (?, ?, ?, ?)`,
    [title, content, createdAt, userId],
  );

  return {
    id: result.insertId,
    title,
    content,
    createdAt,
    userId,
  };
}

// Cập nhật ghi chú
export async function updateNote(
  id: number,
  userId: string,
  title: string,
  content: string,
): Promise<Note | null> {
  const [result] = await pool.execute<ResultSetHeader>(
    `UPDATE notes
     SET title = ?, content = ?
     WHERE id = ? AND userId = ?`,
    [title, content, id, userId],
  );

  if (result.affectedRows === 0) {
    return null;
  }

  return getNoteByIdAndUserId(id, userId);
}

// Xóa ghi chú
export async function deleteNote(
  id: number,
  userId: string,
): Promise<boolean> {
  const [result] = await pool.execute<ResultSetHeader>(
    `DELETE FROM notes
     WHERE id = ? AND userId = ?`,
    [id, userId],
  );

  return result.affectedRows > 0;
}
