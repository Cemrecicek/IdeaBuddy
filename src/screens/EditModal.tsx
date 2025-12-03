import React from "react";
import { View, Text, Button } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Edit">;

export default function EditModal({ navigation }: Props) {
  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 20 }}>Notu Düzenle</Text>

      <Button title="Kapat" onPress={() => navigation.goBack()} />
    </View>
  );
}
