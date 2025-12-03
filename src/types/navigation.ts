import type { Project } from "./project";

export type RootStackParamList = {
  Home: { newProject?: Project } | undefined;
  Detail: undefined;
  Create: undefined;
  Edit: undefined;
  Settings: undefined;
};
