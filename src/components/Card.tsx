import React from "react";
import { View, Text, StyleSheet } from "react-native";

type CardProps = {
  title: string;
  note?: string;
  checklist?: { done: boolean }[];
  color: string;
  isImportant?: boolean;
};

/* HTML temizleme */
function stripHTML(html: string) {
  if (!html) return "";
  return html
    .replace(/<li>/g, "• ")
    .replace(/<\/li>/g, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\n+/g, " ")
    .trim();
}

/* Renk koyulaştırıcı — important için */
function darken(hex: string, amount: number) {
  const num = parseInt(hex.replace("#", ""), 16);
  let r = (num >> 16) - 255 * amount;
  let g = ((num >> 8) & 0x00ff) - 255 * amount;
  let b = (num & 0x0000ff) - 255 * amount;

  r = Math.max(0, r);
  g = Math.max(0, g);
  b = Math.max(0, b);

  return `rgb(${r}, ${g}, ${b})`;
}

export default function Card({ title, note, checklist, color, isImportant }: CardProps) {
  
  const hasChecklist = checklist && checklist.length > 0;

  const progress = hasChecklist
    ? Math.round((checklist.filter(i => i.done).length / checklist.length) * 100)
    : 0;

  const plain = note ? stripHTML(note) : "";
  const preview = plain
    ? plain.split(" ").slice(0, 12).join(" ") +
      (plain.split(" ").length > 12 ? "..." : "")
    : "";

  // Önemli kartlar için rengi koyulaştır
  const finalColor = isImportant ? darken(color, 0.12) : color;

  return (
    <View style={[styles.card, { backgroundColor: finalColor }]}>

      {/* BAŞLIK — arka plan YOK */}
      <Text style={styles.title} numberOfLines={2}>
        {isImportant ? "★ " : ""}
        {title}
      </Text>

      {!hasChecklist && preview.length > 0 && (
        <Text style={styles.preview} numberOfLines={3}>
          {preview}
        </Text>
      )}

      {/* Progress */}
      {hasChecklist && (
        <View style={styles.progressRow}>
          <View style={styles.dots}>
            {[0, 1, 2, 3, 4].map((i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  progress >= (i + 1) * 20 && styles.dotActive,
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
    aspectRatio: 0.82,
    borderRadius: 26,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 1,
  },

  title: {
    fontSize: 18,     // daha büyük başlık
    fontWeight: "700",
    color: "#222",
    marginBottom: 14,
  },

  preview: {
    fontSize: 15,
    color: "#444",
    lineHeight: 22,
  },

  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    gap: 10,
  },

  dots: {
    flexDirection: "row",
    gap: 6,
  },

  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#bbb",
  },

  dotActive: {
    backgroundColor: "#222",
  },

  percent: {
    fontSize: 13.5,
    fontWeight: "700",
    color: "#333",
  },
});
