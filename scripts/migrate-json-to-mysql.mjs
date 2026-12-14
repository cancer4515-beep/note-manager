
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";

// Đọc biến môi trường từ .env.local
dotenv.config({ path: ".env.local" });

// Đường dẫn dữ liệu sao lưu
const usersPath = path.join(
  process.cwd(),
  "data",
  "users-db.backup.json",
);

const notesPath = path.join(
  process.cwd(),
  "data",
  "notes-db.backup.json",
);

// Đọc file JSON
function readJson(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Không tìm thấy file: ${filePath}`);
  }

  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

async function migrate() {
  // Kiểm tra biến môi trường
  const requiredVariables = [
    "DB_HOST",
    "DB_PORT",
    "DB_USER",
    "DB_PASSWORD",
    "DB_NAME",
  ];

  for (const key of requiredVariables) {
    if (!process.env[key]) {
      throw new Error(`Thiếu biến môi trường: ${key}`);
    }
  }

  // Đọc dữ liệu cũ
  const users = readJson(usersPath);
  const notes = readJson(notesPath);

  if (!Array.isArray(users) || !Array.isArray(notes)) {
    throw new Error("Dữ liệu JSON không đúng định dạng mảng.");
  }

  if (users.length !== 2 || notes.length !== 6) {
    throw new Error(
      `Số lượng dữ liệu không đúng dự kiến. Users: ${users.length}, Notes: ${notes.length}`,
    );
  }

  // Kiểm tra tài khoản
  const userIds = new Set();
  const emails = new Set();

  for (const user of users) {
    if (
      typeof user.id !== "string" ||
      !user.id ||
      typeof user.name !== "string" ||
      typeof user.email !== "string" ||
      typeof user.passwordHash !== "string" ||
      typeof user.createdAt !== "string"
    ) {
      throw new Error("Có tài khoản thiếu hoặc sai kiểu dữ liệu.");
    }

    if (userIds.has(user.id)) {
      throw new Error(`ID tài khoản bị trùng: ${user.id}`);
    }

    const email = user.email.trim().toLowerCase();

    if (emails.has(email)) {
      throw new Error("Email tài khoản bị trùng.");
    }

    userIds.add(user.id);
    emails.add(email);
  }

  // Kiểm tra ghi chú
  const noteIds = new Set();

  for (const note of notes) {
    const id = Number(note.id);

    if (
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      typeof note.title !== "string" ||
      typeof note.content !== "string" ||
      typeof note.createdAt !== "string" ||
      typeof note.userId !== "string"
    ) {
      throw new Error("Có ghi chú thiếu hoặc sai kiểu dữ liệu.");
    }

    if (!userIds.has(note.userId)) {
      throw new Error(
        `Ghi chú ${note.id} không có tài khoản sở hữu tương ứng.`,
      );
    }

    if (noteIds.has(id)) {
      throw new Error(`ID ghi chú bị trùng: ${id}`);
    }

    noteIds.add(id);
  }

  // Kết nối MySQL
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    // Chỉ import khi cả hai bảng đều đang trống
    const [existingUsers] = await connection.execute(
      "SELECT COUNT(*) AS total FROM users",
    );

    const [existingNotes] = await connection.execute(
      "SELECT COUNT(*) AS total FROM notes",
    );

    if (
      Number(existingUsers[0].total) !== 0 ||
      Number(existingNotes[0].total) !== 0
    ) {
      throw new Error(
        "MySQL không còn trống. Dừng import để tránh nhập trùng.",
      );
    }

    // Nhập tài khoản trước
    for (const user of users) {
      await connection.execute(
        `INSERT INTO users
          (id, name, email, passwordHash, createdAt)
         VALUES (?, ?, ?, ?, ?)`,
        [
          user.id,
          user.name,
          user.email.trim().toLowerCase(),
          user.passwordHash,
          user.createdAt,
        ],
      );
    }

    // Nhập ghi chú sau
    for (const note of notes) {
      await connection.execute(
        `INSERT INTO notes
          (id, title, content, createdAt, userId)
         VALUES (?, ?, ?, ?, ?)`,
        [
          Number(note.id),
          note.title,
          note.content,
          note.createdAt,
          note.userId,
        ],
      );
    }

    await connection.commit();
    transactionStarted = false;

    console.log("Chuyển dữ liệu thành công!");
    console.log(`Tài khoản đã chuyển: ${users.length}`);
    console.log(`Ghi chú đã chuyển: ${notes.length}`);
  } catch (error) {
    if (transactionStarted) {
      await connection.rollback();
    }

    throw error;
  } finally {
    await connection.end();
  }
}

migrate().catch((error) => {
  console.error("Chuyển dữ liệu thất bại:", error.message);
  process.exitCode = 1;
});
