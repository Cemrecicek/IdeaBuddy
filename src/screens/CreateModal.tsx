import React, { useState, useRef, useLayoutEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { RichEditor, RichToolbar, actions } from "react-native-pell-rich-editor";

import { saveProject } from "../utils/storage";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types/navigation";
import type { Project } from "../types/project";

type Props = NativeStackScreenProps<RootStackParamList, "Create">;

/* -----------------------------
   Sticky renk paleti
------------------------------ */
const STICKY_COLORS = [
  "#fef7ad", // soft yellow
  "#fcc8c7", // soft pink
  "#e7fcf0", // mint
  "#b3d6e6", // blue
  "#cdc3e7", // lilac
];

/* -----------------------------
   Rengi biraz koyulaştırma
------------------------------ */
function darkenColor(hex: string, amount = 0.15) {
  const num = parseInt(hex.slice(1), 16);
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;

  r = Math.max(0, Math.min(255, r * (1 - amount)));
  g = Math.max(0, Math.min(255, g * (1 - amount)));
  b = Math.max(0, Math.min(255, b * (1 - amount)));

  return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, "0")}`;
}

/* -----------------------------
   HTML → Checklist parser
   (sadece checkbox içeren <li>’leri alıyoruz)
------------------------------ */
function extractChecklistFromHTML(html: string): { done: boolean; text: string }[] {
  if (!html) return [];

  const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  const items: { done: boolean; text: string }[] = [];

  let match: RegExpExecArray | null;

  while ((match = liRegex.exec(html)) !== null) {
    let liContent = match[1];

    // checkbox yoksa bu sadece normal liste → checklist sayma
    if (!liContent.includes("checkbox")) continue;

    const done = liContent.includes("checked");

    // checkbox inputunu temizle
    liContent = liContent.replace(/<input[^>]*>/gi, "");

    // HTML taglarını temizle
    let text = liContent.replace(/<[^>]+>/g, "").trim();
    text = text.replace(/&nbsp;/g, " ").trim();

    if (text.length > 0) {
      items.push({ done, text });
    }
  }

  return items;
}

export default function CreateModal({ navigation }: Props) {
  const [title, setTitle] = useState("");
  const [note, setNote] = useState(""); // HTML içerik
  const [isImportant, setIsImportant] = useState(false);
  const [color, setColor] = useState(STICKY_COLORS[0]);

  const richText = useRef<RichEditor>(null);

  /* -----------------------------
     Kaydet fonksiyonu
  ------------------------------ */
  async function handleSave() {
    const checklist = extractChecklistFromHTML(note);

    const newProject: Project = {
      id: Date.now().toString(),
      title,
      note,
      checklist,
      isImportant,
      color,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await saveProject(newProject);
    navigation.goBack();
  }

  /* -----------------------------
     Header'a ✓ koy
  ------------------------------ */
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={handleSave}>
          <Text style={{ fontSize: 22, paddingRight: 8, color:"#cececeff" }}>✓</Text>
        </TouchableOpacity>
      ),
      title: "Yeni Not",
    });
  }, [navigation, title, note, isImportant, color]);

  const titleBg = darkenColor(color, 0.15);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Renk seçici */}
      <View style={styles.colorRow}>
        {STICKY_COLORS.map((c) => (
          <TouchableOpacity
            key={c}
            style={[
              styles.colorDot,
              { backgroundColor: c, borderWidth: color === c ? 2 : 0 },
            ]}
            onPress={() => setColor(c)}
          />
        ))}
      </View>

      {/* Not kartı */}
      <View style={[styles.card, { backgroundColor: color }]}>
        {/* Başlık alanı (bir tık koyu renk) */}
        <View style={[styles.titleBar, { backgroundColor: titleBg }]}>
          <TextInput
            style={styles.titleInput}
            placeholder="Başlık..."
            placeholderTextColor="#444"
            value={title}
            onChangeText={setTitle}
          />

          {/* Important toggle */}
          <TouchableOpacity
            style={styles.starButton}
            onPress={() => setIsImportant((prev) => !prev)}
          >
            <Text style={[styles.star, isImportant && styles.starActive]}>
              {isImportant ? "★" : "☆"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Not içeriği alanı */}
        <View style={styles.noteBody}>
          <RichEditor
            ref={richText}
            placeholder="Notunuzu yazın..."
            onChange={(html) => setNote(html)}
            editorStyle={{
              backgroundColor: "transparent",
              caretColor: "#000",
              contentCSSText: "input[type=checkbox]{width:18px;height:18px;}",
            }}
            style={styles.richEditor}
          />
        </View>
      </View>

      {/* Toolbar en altta */}
      <RichToolbar
        editor={richText}
        style={styles.richToolbar}
        iconTint="#333"
        selectedIconTint="#000"
        actions={[
          actions.setBold,
          actions.setItalic,
          actions.setUnderline,
          actions.setStrikethrough,
          actions.insertBulletsList,
          actions.insertOrderedList,
          actions.checkboxList,
          actions.undo,
          actions.redo,
        ]}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fafafa",
  },
  colorRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  colorDot: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderColor: "#333",
  },
  card: {
    borderRadius: 16,
    overflow: "hidden",
    minHeight: 300,
    marginBottom: 16,
  },
  titleBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  titleInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: "700",
    color: "#222",
  },
  starButton: {
    marginLeft: 8,
  },
  star: {
    fontSize: 22,
    color: "#555",
  },
  starActive: {
    color: "#222",
  },
  noteBody: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  richEditor: {
    minHeight: 180,
  },
  richToolbar: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
  },
});
