import React from "react";
import {  useEffect, useState } from "react";
import { loadProjects } from "../utils/storage";
import { View, Text, TouchableOpacity, Button, FlatList, Dimensions } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types/navigation";
import Card from "../components/Card";
import type { Project } from "../types/project";
import EmptyState from "../components/EmptyState";
import SearchBar from "../components/SearchBar";
import FilterModal, { type Filters } from "../components/FilterModal";


type Props = NativeStackScreenProps<RootStackParamList, "Home">;

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2; // 16 padding + 16 spacing

function stripHTML(html: string) {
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


export default function HomeScreen({ navigation, route }: Props) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchText, setSearchText] = useState("");

  const [filters, setFilters] = useState<Filters>({
    important: false,
    checklist: false,
    newest: false,
  });

  const [filterVisible, setFilterVisible] = useState(false);


  useEffect(() => {
    async function fetchData() {
      const stored = await loadProjects();
      setProjects(stored);
    }

    const unsubscribe = navigation.addListener("focus", fetchData);

    return unsubscribe;
  }, [navigation]);


  const filteredProjects = projects.filter((project) => {
    if (!searchText.trim()) return true;

    const query = searchText.toLowerCase();

    const titleMatch = project.title.toLowerCase().includes(query);

    const noteMatch = stripHTML(project.note || "").includes(query);

    const checklistMatch =
      project.checklist?.some((item) =>
        item.text?.toLowerCase().includes(query)
      ) ?? false;

    return titleMatch || noteMatch || checklistMatch;
  });

  const sortedProjects = [...filteredProjects].sort((a, b) => {
    if (a.isImportant && !b.isImportant) return -1;
    if (!a.isImportant && b.isImportant) return 1;
    return 0;
  });




  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#F7F8FA" }}>
      <SearchBar
        value={searchText}
        onChange={setSearchText}
      />

      <FlatList
        data={sortedProjects}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: "space-between" }}
        ListEmptyComponent={
          searchText ? (
            <EmptyState text="Bu kelimeyle eşleşen bir not yok" />
          ) : (
            <EmptyState />
          )
        }

        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={1}
            style={{ width: CARD_WIDTH }}
            onPress={() => navigation.navigate("Detail", { projectId: item.id })}
          >
            <Card
              title={item.title}
              note={item.note}
              checklist={item.checklist}
              color={item.color}
              isImportant={item.isImportant}
            />
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
