export type RootStackParamList = {
  Home: undefined;                       
  Detail: { projectId: string; changed?: boolean };          
  Create: undefined;
  Edit: { projectId: string };
};