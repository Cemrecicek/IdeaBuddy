import React from "react";
import {
    View,
    TextInput,
    StyleSheet,
    Text,
    TouchableOpacity,
} from "react-native";

type Props = {
    value: string;
    onChange: (text: string) => void;
};

export default function SearchBar({ value, onChange }: Props) {
    return (
        <View style={styles.container}>
            {/* 🔍 Sol ikon */}
            <Text style={styles.icon}>🔍</Text>

            {/* Input */}
            <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="Notlarda ara…"
                placeholderTextColor="#999"
                style={styles.input}
                autoCorrect={false}
                clearButtonMode="never" // kendi clear'ımız var
            />

            {/* ❌ Sağ temizleme butonu */}
            {value.length > 0 && (
                <TouchableOpacity
                    onPress={() => onChange("")}
                    style={styles.clearButton}
                    hitSlop={8}
                >
                    <Text style={styles.clearText}>✕</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 16,
        marginBottom: 12,
        height: 44,
        borderRadius: 12,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E1E3E8",
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
    },
    icon: {
        fontSize: 16,
        marginRight: 8,
        color: "#999",
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: "#111",
    },
    clearButton: {
        marginLeft: 8,
        padding: 4,
    },
    clearText: {
        fontSize: 16,
        color: "#999",
    },
});
