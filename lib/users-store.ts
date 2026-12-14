import path from "node:path";

import { createJsonFileStore } from "@/lib/json-file-store";
import type { User } from "@/types/user";

const usersStore = createJsonFileStore<User[]>(
  path.join(process.cwd(), "data", "users-db.json"),
);

export function getUsers(): Promise<User[]> {
  return usersStore.read();
}

export function updateUsers<R>(
  mutate: (
    users: User[],
  ) => { next: User[] | null; result: R } | Promise<{ next: User[] | null; result: R }>,
): Promise<R> {
  return usersStore.update(mutate);
}
