import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  TouchableOpacity,
  ScrollView
} from "react-native";

import { RichEditor, RichToolbar, actions } from "react-native-pell-rich-editor";

import { saveProject } from "../utils/storage";

import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types/navigation";
import type { Project } from "../types/project";

type Props = NativeStackScreenProps<RootStackParamList, "Create">;

/* ---------------------------
   HTML içinden checklist çıkarma
---------------------------- */
function extractChecklistFromHTML(html: string) {
  const regex = /<input type="checkbox"(.*?)>/g;
  const matches = html.match(regex) || [];

  return matches.map((item) => ({
    done: item.includes("checked"),
  }));
}

export default function CreateModal({ navigation }: Props) {
  const [title, setTitle] = useState("");
  const [note, setNote] = useState(""); // HTML formatında içerik
  const [isImportant, setIsImportant] = useState(false);
  const [color, setColor] = useState("#BCD8FF");

  const richText = useRef<RichEditor>(null);

  const handleSave = async () => {
    const checklist = extractChecklistFromHTML(note);

    const newProject: Project = {
      id: Date.now().toString(),
      title,
      note,          // HTML içerik
      checklist,     // ✔ gerçek checklist (done: true/false)
      isImportant,
      color,
    };

    await saveProject(newProject);
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.header}>Yeni Not Oluştur</Text>

      {/* Başlık */}
      <TextInput
        style={styles.input}
        placeholder="Başlık..."
        value={title}
        onChangeText={setTitle}
      />

      {/* Rich Text Editor */}
      <RichEditor
        ref={richText}
        placeholder="Notunuzu buraya yazın..."
        onChange={(html) => setNote(html)}
        initialContentHTML="<p></p>"   // ✔ checklist için temiz başlangıç
        editorStyle={{
          backgroundColor: "#fff",
          caretColor: "#000",
          contentCSSText: "input[type=checkbox]{width:18px;height:18px;}",
        }}
        style={styles.richEditor}
      />

      {/* Toolbar */}
      <RichToolbar
        style={styles.richToolbar}
        editor={richText}
        iconTint="#333"
        selectedIconTint="#000"
        actions={[
          actions.setBold,
          actions.setItalic,
          actions.setUnderline,
          actions.setStrikethrough,
          actions.insertBulletsList,
          actions.insertOrderedList,
          actions.checkboxList,     // ✔ DOĞRU CHECKLIST ACTION
          actions.undo,
          actions.redo,
        ]}
      />


      {/* Important */}
      <TouchableOpacity
        style={styles.importantButton}
        onPress={() => setIsImportant(!isImportant)}
      >
        <Text style={styles.importantText}>
          {isImportant ? "★ Önemli" : "☆ Önemli değil"}
        </Text>
      </TouchableOpacity>

      {/* Renk seçimi */}
      <View style={styles.colorRow}>
        {["#BCD8FF", "#FFD84D", "#FF8FA1"].map((c) => (
          <TouchableOpacity
            key={c}
            style={[
              styles.colorBox,
              {
                backgroundColor: c,
                borderWidth: color === c ? 2 : 0,
                borderColor: "#333",
              },
            ]}
            onPress={() => setColor(c)}
          />
        ))}
      </View>

      {/* Kaydet */}
      <Button title="Kaydet" onPress={handleSave} />

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fafafa",
  },
  header: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  richEditor: {
    minHeight: 150,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 10,
    marginBottom: 20,
    backgroundColor: "#fff",
  },
  richToolbar: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    marginBottom: 20,
    backgroundColor: "#fff",
  },
  importantButton: {
    marginBottom: 16,
  },
  importantText: {
    fontSize: 18,
    fontWeight: "600",
  },
  colorRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  colorBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
});
