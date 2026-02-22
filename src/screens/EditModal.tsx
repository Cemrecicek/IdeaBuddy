import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, Modal, Pressable,
} from "react-native";
import { RichEditor, RichToolbar, actions } from "react-native-pell-rich-editor";
import { loadProjects, saveProjects } from "../utils/storage";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types/navigation";
import type { Project } from "../types/project";

type Props = NativeStackScreenProps<RootStackParamList, "Edit">;


function darkenColor(hex: string, amount = 18) {
  hex = hex.replace("#", "");
  const num = parseInt(hex, 16);
  let r = (num >> 16) - amount;
  let g = ((num >> 8) & 0xff) - amount;
  let b = (num & 0xff) - amount;

  r = Math.max(0, r);
  g = Math.max(0, g);
  b = Math.max(0, b);

  return (
    "#" +
    ((r << 16) | (g << 8) | b)
      .toString(16)
      .padStart(6, "0")
  );
}

export default function EditModal({ route, navigation }: Props) {
  const { projectId } = route.params;
  const [showExitModal, setShowExitModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // İlk hali saklamak için
  const initialRef = useRef<{
    title: string;
    note: string;
    color: string;
    isImportant: boolean;
  } | null>(null);

  const [project, setProject] = useState<Project | null>(null);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [color, setColor] = useState("#FFEFA9");
  const [isImportant, setIsImportant] = useState(false);
  const headerColor = darkenColor(color, 18);
  const richText = useRef<RichEditor>(null);

  useEffect(() => {
    (async () => {
      const all = await loadProjects();
      const found = all.find((x) => x.id === projectId) || null;
      if (found) {
        setProject(found);
        setTitle(found.title);
        setNote(found.note);
        setColor(found.color);
        setIsImportant(found.isImportant || false);

        initialRef.current = {
          title: found.title,
          note: found.note,
          color: found.color,
          isImportant: found.isImportant || false,
        };
      }
    })();
  }, []);
  const isSavingRef = useRef(false);
  const forceExitRef = useRef(false);

  const saveChanges = async () => {
    if (!project) return;

    isSavingRef.current = true; // 👈 KRİTİK

    const updated: Project = {
      ...project,
      title,
      note,
      color,
      isImportant,
      updatedAt: Date.now(),
    };

    const all = await loadProjects();
    const newList = all.map((p) => (p.id === updated.id ? updated : p));

    await saveProjects(newList);
    navigation.goBack();

  };


  const hasUnsavedChanges = () => {
    if (!initialRef.current) return false;

    return (
      initialRef.current.title !== title ||
      initialRef.current.note !== note ||
      initialRef.current.color !== color ||
      initialRef.current.isImportant !== isImportant
    );
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (e) => {
      if (isSavingRef.current || forceExitRef.current) {
        return;
      }

      if (!hasUnsavedChanges()) {
        return;
      }

      e.preventDefault();
      setShowExitModal(true);
    });

    return unsubscribe;
  }, [navigation, title, note, color, isImportant]);

  const deleteProject = async () => {
    if (!project) return;

    const all = await loadProjects();
    const filtered = all.filter((p) => p.id !== project.id);

    await saveProjects(filtered);

    // Stack'i temizle → Home'a dön
    navigation.reset({
      index: 0,
      routes: [{ name: "Home" }],
    });
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => setShowDeleteModal(true)}
          style={{ paddingRight: 12 }}
        >
          <Text style={{ fontSize: 18 }}>🗑️</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);



  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 200 }}
        keyboardShouldPersistTaps="handled"
      >

        {/* Renk seçenekleri */}
        <View style={styles.colorRow}>
          {["#FFEFA9", "#FAD0D7", "#E9F7F5", "#CFE2FF", "#E7D6E9"].map((c) => (
            <TouchableOpacity
              key={c}
              style={[
                styles.colorDot,
                { backgroundColor: c, borderColor: color === c ? "#333" : "#ccc" },
              ]}
              onPress={() => setColor(c)}
            />
          ))}
        </View>

        {/* KART */}
        <View style={[styles.card, { backgroundColor: color }]}>
          {/* Başlık satırı */}
          <View style={[styles.titleBar, { backgroundColor: headerColor }]}>
            <TextInput
              style={styles.titleInput}
              value={title}
              onChangeText={setTitle}
              placeholder="Başlık..."
              placeholderTextColor="#666"
            />
            <TouchableOpacity onPress={() => setIsImportant(!isImportant)}>
              <Text style={[styles.star, isImportant && styles.starActive]}>
                {isImportant ? "★" : "☆"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* EDITOR */}
          <View style={{ padding: 12 }}>
            <RichEditor
              ref={richText}
              initialContentHTML={note}
              onChange={(html) => setNote(html)}
              placeholder="Notunuzu düzenleyin..."
              editorStyle={{
                backgroundColor: "transparent",
                caretColor: "#000",
              }}
              style={{
                minHeight: 240,
              }}
            />
          </View>
        </View>

        {/* TOOLBAR */}
        <RichToolbar
          editor={richText}
          style={styles.toolbar}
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

        {/* KAYDET */}
        <TouchableOpacity style={styles.saveButton} onPress={saveChanges}>
          <Text style={styles.saveText}>Kaydet</Text>
        </TouchableOpacity>

      </ScrollView>

      <Modal
        transparent
        visible={showExitModal}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              Değişiklikler kaydedilmedi
            </Text>

            <Text style={styles.modalText}>
              Çıkarsan yaptığın değişiklikler kaybolacak.
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalCancel}
                onPress={() => setShowExitModal(false)}
              >
                <Text style={styles.modalCancelText}>Vazgeç</Text>
              </Pressable>

              <Pressable
                style={styles.modalConfirm}
                onPress={() => {
                  forceExitRef.current = true; // 👈 KRİTİK
                  setShowExitModal(false);
                  navigation.goBack();
                }}
              >
                <Text style={styles.modalConfirmText}>Çık</Text>
              </Pressable>

            </View>
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        visible={showDeleteModal}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              Not silinecek
            </Text>

            <Text style={styles.modalText}>
              Bu not kalıcı olarak silinecek. Emin misin?
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalCancel}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={styles.modalCancelText}>Vazgeç</Text>
              </Pressable>

              <Pressable
                style={styles.modalConfirm}
                onPress={deleteProject}
              >
                <Text style={styles.modalConfirmText}>Sil</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>




    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#F7F8FA",
  },

  card: {
    borderRadius: 20,
    marginTop: 20,
    overflow: "hidden",
    marginHorizontal: 24,
    elevation: 2,
    minHeight: "60%",  
  },

  titleBar: {
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  titleInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: "700",
  },

  star: {
    fontSize: 22,
    color: "#777",
    marginLeft: 10,
  },

  starActive: {
    color: "#000",
  },

  colorRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginTop: 16,
  },

  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 2,
  },

  toolbar: {
    margin: 16,
    borderRadius: 16,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
  },

  saveButton: {
    backgroundColor: "#222",
    padding: 14,
    alignSelf: "center",
    borderRadius: 10,
    paddingHorizontal: 40,
    marginTop: 20,
  },

  saveText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },

  modalText: {
    fontSize: 14,
    color: "#555",
    textAlign: "center",
    marginBottom: 20,
  },

  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 16,
  },

  modalCancel: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },

  modalCancelText: {
    fontSize: 14,
    color: "#666",
  },

  modalConfirm: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },

  modalConfirmText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#d11a2a",
  },

});
