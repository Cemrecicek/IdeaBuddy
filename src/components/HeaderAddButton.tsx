import React from "react";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";

export default function HeaderAddButton({ onPress }: { onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.button}>
      <Text style={styles.plus}>＋</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  plus: {
    fontSize: 24,
    color: "#ffffffff",
    marginTop: -2,
  },
});
