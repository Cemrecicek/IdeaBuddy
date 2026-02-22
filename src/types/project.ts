export type Project = {
  id: string;
  title: string;
  note: string; // HTML içerik
  checklist: { done: boolean; text: string }[]; // ⭐ text eklendi
  isImportant: boolean;
  color: string;
  createdAt: number;
  updatedAt: number;
};
