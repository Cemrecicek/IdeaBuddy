import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "../screens/HomeScreen";
import DetailScreen from "../screens/DetailScreen";
import CreateModal from "../screens/CreateModal";
import EditModal from "../screens/EditModal";
import HeaderLogo from "../components/HeaderLogo";
import HeaderAddButton from "../components/HeaderAddButton";


import { RootStackParamList } from "../types/navigation";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
      screenOptions={{
          headerStyle: { backgroundColor: "#051629ff" },   // ✔ lacivert header
          headerTintColor: "#fff",                       // ✔ tüm ikonlar beyaz
          headerTitleAlign: "left",
          headerShadowVisible: false,
        }}
      >

        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={({ navigation }) => ({
            headerStyle: {
              backgroundColor: "#051629ff",  // daha koyu ton öneriyorum
              height: 110,
            },
            headerTitle: () => <HeaderLogo />,

            headerRight: () => (
              <HeaderAddButton onPress={() => navigation.navigate("Create")} />
            ),
          })}
        />

        <Stack.Screen name="Detail" component={DetailScreen} options={{ animation: "fade" }} />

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
