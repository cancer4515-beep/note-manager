
import "server-only";

import type { RowDataPacket, ResultSetHeader } from "mysql2";
import pool from "@/lib/db";
import type { User } from "@/types/user";

interface UserRow extends RowDataPacket {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

// Tìm tài khoản bằng email
export async function getUserByEmail(
  email: string,
): Promise<User | null> {
  const [rows] = await pool.execute<UserRow[]>(
    `SELECT id, name, email, passwordHash, createdAt
     FROM users
     WHERE email = ?
     LIMIT 1`,
    [email],
  );

  return rows[0] ?? null;
}

// Tìm tài khoản bằng ID
export async function getUserById(
  id: string,
): Promise<User | null> {
  const [rows] = await pool.execute<UserRow[]>(
    `SELECT id, name, email, passwordHash, createdAt
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [id],
  );

  return rows[0] ?? null;
}

// Tạo tài khoản mới
export async function createUser(user: User): Promise<void> {
  await pool.execute<ResultSetHeader>(
    `INSERT INTO users
      (id, name, email, passwordHash, createdAt)
     VALUES (?, ?, ?, ?, ?)`,
    [
      user.id,
      user.name,
      user.email,
      user.passwordHash,
      user.createdAt,
    ],
  );
}
