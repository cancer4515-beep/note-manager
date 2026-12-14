import { randomUUID } from "node:crypto";
import { readFile, rename, unlink, writeFile } from "node:fs/promises";

type UpdateResult<T, R> = {
  next: T | null;
  result: R;
};

export function createJsonFileStore<T>(filePath: string) {
  let updateQueue: Promise<void> = Promise.resolve();

  async function read(): Promise<T> {
    const data = await readFile(filePath, "utf8");
    return JSON.parse(data) as T;
  }

  async function writeAtomically(value: T): Promise<void> {
    const temporaryPath = `${filePath}.${process.pid}.${randomUUID()}.tmp`;

    try {
      await writeFile(temporaryPath, JSON.stringify(value, null, 2), "utf8");
      await rename(temporaryPath, filePath);
    } catch (error) {
      await unlink(temporaryPath).catch(() => undefined);
      throw error;
    }
  }

  async function update<R>(
    mutate: (current: T) => UpdateResult<T, R> | Promise<UpdateResult<T, R>>,
  ): Promise<R> {
    // shortcut: This lock is process-local. Use a database before running multiple app instances.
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
