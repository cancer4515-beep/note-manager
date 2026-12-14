
import Link from "next/link";
import { formatNoteDate } from "@/lib/note-date";
import type { Note } from "@/types/note";

type NoteCardProps = {
  note: Note;
};

export default function NoteCard({ note }: NoteCardProps) {
  return (
    <article className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-6 h-full min-w-0 flex flex-col hover:shadow-md transition-shadow">
      <h2 className="text-xl font-bold text-gray-800 mb-3 break-words">
        {note.title}
      </h2>

      <p className="text-sm text-gray-500 mb-4">
        Ngày tạo: {formatNoteDate(note.createdAt)}
      </p>

      <p className="text-gray-600 mb-6 line-clamp-3 break-words whitespace-pre-wrap flex-1">
        {note.content}
      </p>

      <Link
        href={`/notes/${note.id}`}
        className="inline-block text-blue-600 font-medium hover:underline"
      >
        Xem chi tiết →
      </Link>
    </article>
  );
}
