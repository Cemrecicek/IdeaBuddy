import React from "react";
import { View, Text, StyleSheet } from "react-native";

type CardProps = {
  title: string;
  note?: string;        // HTML içerik
  checklist?: { done: boolean }[];
  color: string;
  isImportant?: boolean;
};

/* -----------------------------
   HTML → Plain Text DÖNÜŞTÜRÜCÜ 
-------------------------------- */
function stripHTML(html: string) {
  if (!html) return "";

  return html
    .replace(/<li>/g, "• ")               // checklist maddeleri için nokta ekle
    .replace(/<\/li>/g, "\n")             // madde bitince satır at
    .replace(/<br\s*\/?>/gi, "\n")        // <br> → yeni satır
    .replace(/<[^>]+>/g, "")              // tüm HTML taglarını kaldır
    .replace(/\n+/g, " ")                 // fazla satır boşluklarını temizle
    .trim();
}

export default function Card({ title, note, checklist, color, isImportant }: CardProps) {
  
  // checklist var mı?
  const hasChecklist = checklist && checklist.length > 0;

  // progress hesaplama
  const progress = hasChecklist
    ? Math.round((checklist.filter(item => item.done).length / checklist.length) * 100)
    : 0;

  /* ----------- HTML PREVIEW DÜZELTME --------- */
  const plainText = note ? stripHTML(note) : "";

  const preview = plainText
    ? plainText.split(" ").slice(0, 10).join(" ") +
      (plainText.split(" ").length > 10 ? "..." : "")
    : "";

  return (
    <View style={[styles.card, { backgroundColor: color }]}>
      
      {/* Başlık */}
      <Text style={styles.title} numberOfLines={1}>
        {isImportant ? "★ " : ""}
        {title}
      </Text>

      {/* HTML'den temizlenmiş özet — sadece checklist yoksa */}
      {!hasChecklist && preview.length > 0 && (
        <Text style={styles.preview} numberOfLines={2}>
          {preview}
        </Text>
      )}

      {/* Checklist varsa ilerleme göstergesi */}
      {hasChecklist && (
        <View style={styles.progressRow}>
          <View style={styles.dots}>
            {[0,1,2,3,4].map(i => (
              <View
                key={i}
                style={[
                  styles.dot,
                  { opacity: progress >= (i + 1) * 20 ? 1 : 0.25 }
                ]}
              />
            ))}
          </View>

          <Text style={styles.percent}>{progress}%</Text>
        </View>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    aspectRatio: 3 / 4,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222",
    marginBottom: 14,
  },
  preview: {
    fontSize: 14,
    color: "#444",
    lineHeight: 20,
  },
  progressRow: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dots: {
    flexDirection: "row",
    gap: 5,
  },
  dot: {
    width: 8,
    height: 8,
    backgroundColor: "#000",
    borderRadius: 4,
  },
  percent: {
    fontSize: 14,
    fontWeight: "600",
    color: "#222",
  },
});
