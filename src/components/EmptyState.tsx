import React from "react";
import { View, Text, StyleSheet } from "react-native";

type Props = {
  text?: string;
};

export default function EmptyState({ text }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        {text ??
          "Fikirlerini, yapılacaklarını ve notlarını eklemek için sağ üstteki + butonunu kullanabilirsin."}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 60,
    paddingHorizontal: 32,
    alignItems: "center",
  },
  text: {
    fontSize: 15,
    color: "#888",
    textAlign: "center",
    lineHeight: 22,
  },
});
