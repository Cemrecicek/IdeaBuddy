import React, { useEffect, useLayoutEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import RenderHTML from "react-native-render-html";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types/navigation";
import type { Project } from "../types/project";
import { loadProjects, saveProjects } from "../utils/storage";

type Props = NativeStackScreenProps<RootStackParamList, "Detail">;

/* -------- renk koyulaştırma -------- */
function darkenColor(hex: string, amount = 15) {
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

/* -------- checklist HTML temizleme -------- */
function removeChecklistFromHTML(html: string) {
  if (!html) return "";
  return html.replace(/<li[^>]*>([\s\S]*?checkbox[\s\S]*?)<\/li>/gi, "");
}

export default function DetailScreen({ route, navigation }: Props) {
  const { projectId } = route.params;
  const { width } = useWindowDimensions();

  const [project, setProject] = useState<Project | null>(null);

  /* -------- PROJEYİ YÜKLE -------- */
  const fetchProject = useCallback(async () => {
    const all = await loadProjects();
    const found = all.find((p) => p.id === projectId) || null;
    setProject(found);
  }, [projectId]);

  /* İlk yükleme */
  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  useEffect(() => {
  if (route.params?.changed) {
    fetchProject(); // 👈 storage’dan tekrar yükle
    navigation.setParams({ changed: false }); // 👈 flag’i temizle
  }
}, [route.params?.changed]);


  /* Edit’ten / Home’dan geri gelince YENİLE */
  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", fetchProject);
    return unsubscribe;
  }, [navigation, fetchProject]);

  /* Header edit icon */
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () =>
        project ? (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("Edit", { projectId: project.id })
            }
          >
            <Text style={{ fontSize: 18 }}>✏️</Text>
          </TouchableOpacity>
        ) : null,
    });
  }, [navigation, project]);

  /* -------- FAVORI TOGGLE -------- */
  const toggleImportant = async () => {
    if (!project) return;

    const all = await loadProjects();
    const updated = all.map((p) =>
      p.id === project.id ? { ...p, isImportant: !p.isImportant, updatedAt: Date.now(), } : p
    );

    await saveProjects(updated);
    setProject(updated.find((p) => p.id === project.id) || null);
  };

  /* -------- CHECKLIST TOGGLE -------- */
  const toggleChecklistItem = async (index: number) => {
    if (!project || !project.checklist) return;

    const updatedChecklist = project.checklist.map((item, i) =>
      i === index ? { ...item, done: !item.done } : item
    );

    const all = await loadProjects();
    const updated = all.map((p) =>
      p.id === project.id ? { ...p, checklist: updatedChecklist, updatedAt:Date.now(), } : p
    );

    await saveProjects(updated);
    setProject(updated.find((p) => p.id === project.id) || null);
  };

  if (!project) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text>Not bulunamadı.</Text>
      </View>
    );
  }

  /* -------- TARİH -------- */
  const createdDate = project.createdAt
    ? new Date(project.createdAt)
    : new Date(Number(project.id));

  const createdLabel =
    "Created: " +
    createdDate.toLocaleDateString("tr-TR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }) +
    " — " +
    createdDate.toLocaleTimeString("tr-TR", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const bgColor = project.isImportant
    ? darkenColor(project.color, 18)
    : project.color;

  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* BAŞLIK */}
        <View style={styles.titleRow}>
          <Text style={styles.title}>{project.title}</Text>
          <TouchableOpacity onPress={toggleImportant}>
            <Text style={[styles.star, project.isImportant && styles.starActive]}>
              {project.isImportant ? "★" : "☆"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* HTML İÇERİK */}
        {project.note ? (
          <RenderHTML
            contentWidth={width - 32}
            source={{ html: removeChecklistFromHTML(project.note) }}
          />
        ) : null}

        {/* CHECKLIST */}
        {project.checklist && project.checklist.length > 0 && (
          <View style={styles.checklistSection}>
            {project.checklist.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.checklistRow}
                onPress={() => toggleChecklistItem(index)}
              >
                <View
                  style={[
                    styles.checkbox,
                    item.done && styles.checkboxChecked,
                  ]}
                >
                  {item.done && <Text style={styles.checkboxMark}>✓</Text>}
                </View>
                <Text
                  style={[
                    styles.checklistText,
                    item.done && styles.checklistTextDone,
                  ]}
                >
                  {item.text || `Madde ${index + 1}`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* TARİH */}
        <Text style={styles.createdAt}>{createdLabel}</Text>
      </ScrollView>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { justifyContent: "center", alignItems: "center" },

  content: {
    padding: 16,
    paddingBottom: 32,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    flex: 1,
    marginRight: 8,
  },

  star: {
    fontSize: 24,
    color: "#555",
  },

  starActive: {
    color: "#222",
  },

  checklistSection: {
    marginTop: 24,
  },

  checklistRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },

  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#333",
    marginRight: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  checkboxChecked: {
    backgroundColor: "#333",
  },

  checkboxMark: {
    color: "#fff",
    fontSize: 14,
  },

  checklistText: {
    fontSize: 14,
  },

  checklistTextDone: {
    textDecorationLine: "line-through",
    color: "#666",
  },

  createdAt: {
    marginTop: 24,
    fontSize: 12,
    color: "#444",
  },
});
