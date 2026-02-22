import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Project } from "../types/project";

const STORAGE_KEY = "projects";

export async function saveProject(newProject: Project) {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    const projects: Project[] = json ? JSON.parse(json) : [];
    const updated = [newProject, ...projects];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (error) {
    console.log("Save error:", error);
  }
}

export async function loadProjects(): Promise<Project[]> {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    return json ? JSON.parse(json) : [];
  } catch (error) {
    console.log("Load error:", error);
    return [];
  }
}
// ⭐ DetailScreen için: güncellenmiş listeyi kaydetmek
export async function saveProjects(projects: Project[]) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch (error) {
    console.log("Save all error:", error);
  }
}