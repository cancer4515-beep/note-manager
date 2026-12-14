
import { randomUUID } from "node:crypto";
import {
  mkdir,
  readFile,
  rename,
  unlink,
  writeFile,
} from "node:fs/promises";
import path from "node:path";

type UpdateResult<T, R> = {
  next: T | null;
  result: R;
};

export function createJsonFileStore<T>(filePath: string) {
  let updateQueue: Promise<void> = Promise.resolve();

  async function ensureFileExists(): Promise<void> {
    await mkdir(path.dirname(filePath), { recursive: true });

    try {
      await writeFile(filePath, "[]", {
        encoding: "utf8",
        flag: "wx",
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "EEXIST"
      ) {
        return;
      }

      throw error;
    }
  }

  async function read(): Promise<T> {
    await ensureFileExists();

    const data = await readFile(filePath, "utf8");
    return JSON.parse(data) as T;
  }

  async function writeAtomically(value: T): Promise<void> {
    await mkdir(path.dirname(filePath), { recursive: true });

    const temporaryPath = `${filePath}.${process.pid}.${randomUUID()}.tmp`;

    try {
      await writeFile(
        temporaryPath,
        JSON.stringify(value, null, 2),
        "utf8",
      );

      await rename(temporaryPath, filePath);
    } catch (error) {
      await unlink(temporaryPath).catch(() => undefined);
      throw error;
    }
  }

  async function update<R>(
    mutate: (
      current: T,
    ) => UpdateResult<T, R> | Promise<UpdateResult<T, R>>,
  ): Promise<R> {
    const operation = updateQueue.then(async () => {
      const current = await read();
      const { next, result } = await mutate(current);

      if (next !== null) {
        await writeAtomically(next);
      }

      return result;
    });

    updateQueue = operation.then(
      () => undefined,
      () => undefined,
    );

    return operation;
  }

  return { read, update };
}
