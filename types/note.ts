
export interface Note {
  id: number;
  title: string;
  content: string;
  createdAt: string;

  // ID tài khoản sở hữu ghi chú
  userId: string;
}

export const NOTE_TITLE_MAX_LENGTH = 200;
export const NOTE_CONTENT_MAX_LENGTH = 10_000;
