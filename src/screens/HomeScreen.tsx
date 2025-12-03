import React from "react";
import { useLayoutEffect, useEffect, useState } from "react";
import { loadProjects } from "../utils/storage";
import { View, Text, TouchableOpacity, Button, FlatList, Dimensions } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types/navigation";
import Card from "../components/Card";



type Props = NativeStackScreenProps<RootStackParamList, "Home">;

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2; // 16 padding + 16 spacing


export default function HomeScreen({ navigation ,route}: Props) {
  const [projects, setProjects] = useState<any[]>([]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={() => navigation.navigate("Create")}>
          <Text style={{ fontSize: 26, paddingRight: 8 }}>＋</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

useEffect(() => {
  async function fetchData() {
    const stored = await loadProjects();
    setProjects(stored);
  }

  const unsubscribe = navigation.addListener("focus", fetchData);

  return unsubscribe;
}, [navigation]);

useEffect(() => {
  if (route.params?.newProject) {
    setProjects(prev => [route.params!.newProject!, ...prev]);

    navigation.setParams({ newProject: undefined });
  }
}, [route.params]);


  return (
    <View style={{ flex: 1, padding: 16 }}>
      <FlatList
        data={projects}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: "space-between" }}
        renderItem={({ item }) => (
          <View style={{ width: CARD_WIDTH }}>
            <Card
              title={item.title}
              note={item.note}
              checklist={item.checklist}
              color={item.color}
              isImportant={item.isImportant}
            />
          </View>
        )}
      />
    </View>
  );
}
