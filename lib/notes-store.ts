import path from "node:path";

import { createJsonFileStore } from "@/lib/json-file-store";
import type { Note } from "@/types/note";

const notesStore = createJsonFileStore<Note[]>(
  path.join(process.cwd(), "data", "notes-db.json"),
);

export function getNotes(): Promise<Note[]> {
  return notesStore.read();
}

export function updateNotes<R>(
  mutate: (
    notes: Note[],
  ) => { next: Note[] | null; result: R } | Promise<{ next: Note[] | null; result: R }>,
): Promise<R> {
  return notesStore.update(mutate);
}
