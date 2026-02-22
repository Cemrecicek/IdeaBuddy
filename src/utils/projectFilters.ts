import type { Project } from "../types/project";
import type { Filters } from "../components/FilterModal";

/* HTML temizleme */
export function stripHTML(html: string) {
  if (!html) return "";

  return html
    .replace(/<li>/g, " ")
    .replace(/<\/li>/g, " ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/* updatedAt / createdAt fallback */
function getUpdatedTime(p: Project) {
  // @ts-ignore
  if (typeof p.updatedAt === "number") return p.updatedAt;
  // @ts-ignore
  if (typeof p.createdAt === "number") return p.createdAt;
  const n = Number(p.id);
  return Number.isFinite(n) ? n : 0;
}

/* ANA FONKSİYON */
export function getVisibleProjects(
  projects: Project[],
  searchText: string,
  filters: Filters
) {
  // 1) AND filtreler
  let result = projects.filter((p) => {
    if (filters.important && !p.isImportant) return false;
    if (filters.checklist && (!p.checklist || p.checklist.length === 0))
      return false;
    return true;
  });

  // 2) Arama
  if (searchText.trim()) {
    const q = searchText.toLowerCase();

    result = result.filter((p) => {
      const titleMatch = p.title.toLowerCase().includes(q);
      const noteMatch = stripHTML(p.note || "").includes(q);
      const checklistMatch =
        p.checklist?.some((i) =>
          i.text?.toLowerCase().includes(q)
        ) ?? false;

      return titleMatch || noteMatch || checklistMatch;
    });
  }

  // 3) Sıralama
  result = [...result].sort((a, b) => {
    // favoriler üste
    if (a.isImportant && !b.isImportant) return -1;
    if (!a.isImportant && b.isImportant) return 1;

    // en yeniler
    if (filters.newest) return getUpdatedTime(b) - getUpdatedTime(a);

    return 0;
  });

  return result;
}
