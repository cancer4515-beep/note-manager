import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

import { createJsonFileStore } from "../lib/json-file-store";
import { formatNoteDate } from "../lib/note-date";
import { validateNoteInput } from "../lib/note-validation";
import { createRateLimiter } from "../lib/rate-limit";

test("JSON store preserves every concurrent update", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "note-manager-store-"));
  const filePath = path.join(directory, "items.json");

  try {
    await writeFile(filePath, "[]", "utf8");
    const store = createJsonFileStore<number[]>(filePath);

    await Promise.all(
      Array.from({ length: 20 }, (_, value) =>
        store.update((items) => ({
          next: [...items, value],
          result: value,
        })),
      ),
    );

    const items = JSON.parse(await readFile(filePath, "utf8")) as number[];
    assert.equal(items.length, 20);
    assert.equal(new Set(items).size, 20);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("JSON store can return a result without rewriting the file", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "note-manager-store-"));
  const filePath = path.join(directory, "items.json");

  try {
    await writeFile(filePath, "[1]", "utf8");
    const store = createJsonFileStore<number[]>(filePath);
    const result = await store.update((items) => ({ next: null, result: items[0] }));

    assert.equal(result, 1);
    assert.equal(await readFile(filePath, "utf8"), "[1]");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("rate limiter blocks excess attempts, expires, and resets", () => {
  let now = 1_000;
  const limiter = createRateLimiter({ limit: 2, windowMs: 10_000, now: () => now });

  assert.equal(limiter.consume("client").allowed, true);
  assert.equal(limiter.consume("client").allowed, true);
  assert.equal(limiter.consume("client").allowed, false);

  now += 10_001;
  assert.equal(limiter.consume("client").allowed, true);
  limiter.reset("client");
  assert.equal(limiter.consume("client").allowed, true);
});

test("note validation trims valid input and rejects invalid lengths", () => {
  assert.deepEqual(validateNoteInput({ title: "  Tiêu đề  ", content: "  Nội dung  " }), {
    ok: true,
    title: "Tiêu đề",
    content: "Nội dung",
  });
  assert.equal(validateNoteInput({ title: " ", content: "Nội dung" }).ok, false);
  assert.equal(validateNoteInput({ title: "x".repeat(201), content: "Nội dung" }).ok, false);
  assert.equal(validateNoteInput({ title: "Tiêu đề", content: "x".repeat(10_001) }).ok, false);
});

test("note date is displayed in the Ho Chi Minh City timezone", () => {
  assert.equal(formatNoteDate("2026-12-06T18:30:00.000Z"), "07/12/2026");
});
