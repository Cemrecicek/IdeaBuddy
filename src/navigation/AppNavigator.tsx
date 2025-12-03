import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "../screens/HomeScreen";
import DetailScreen from "../screens/DetailScreen";
import CreateModal from "../screens/CreateModal";
import EditModal from "../screens/EditModal";
import SettingsScreen from "../screens/SettingsScreen";

import { RootStackParamList } from "../types/navigation";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>

        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Detail" component={DetailScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />

        {/* Modal Screens */}
        <Stack.Screen
          name="Create"
          component={CreateModal}
          options={{ presentation: "modal" }}
        />
        <Stack.Screen
          name="Edit"
          component={EditModal}
          options={{ presentation: "modal" }}
        />

      </Stack.Navigator>
    </NavigationContainer>
  );
}
