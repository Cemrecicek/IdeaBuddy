import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";

export default function HeaderLogo() {
  return (
    <View style={styles.container}>
      {/* Logo */}
      <Image
        source={require("../../assets/icon.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      {/* Metin */}
      <Text style={styles.text}>IdeaBuddy</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding:5,
    height:80,
  },
  logo: {
    width: 60,  
    height: 60,
    marginRight: 10,
    borderRadius:8,
  },
  text: {
    fontSize: 24,       
    fontWeight: "700",
    color: "#cececeff",   
    letterSpacing: 0.3,
  },
});
