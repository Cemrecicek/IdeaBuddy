export type Project = {
  id: string;
  title: string;
  note: string;
  checklist: { done: boolean }[];
  isImportant: boolean;
  color: string;
};