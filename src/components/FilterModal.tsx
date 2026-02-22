import React from "react";
import { Modal, View, Text, StyleSheet, TouchableOpacity, Pressable } from "react-native";

export type Filters = {
    important: boolean;
    checklist: boolean;
    newest: boolean; // sort gibi düşünebilirsin
};

type Props = {
    visible: boolean;
    filters: Filters;
    onClose: () => void;

    // tek dokunuş → toggle + modal kapanacak
    onToggleImportant: () => void;
    onToggleChecklist: () => void;
    onToggleNewest: () => void;

    // Header'daki ✕: filtreleri temizle + modal kapan
    onClearAll: () => void;
};

function Row({
    label,
    active,
    onPress,
}: {
    label: string;
    active: boolean;
    onPress: () => void;
}) {
    return (
        <TouchableOpacity onPress={onPress} style={styles.row} activeOpacity={0.8}>
            <Text style={[styles.rowText, active && styles.rowTextActive]}>{label}</Text>
            <Text style={[styles.check, active && styles.checkActive]}>{active ? "✓" : ""}</Text>
        </TouchableOpacity>
    );
}

export default function FilterModal({
    visible,
    filters,
    onClose,
    onToggleImportant,
    onToggleChecklist,
    onToggleNewest,
    onClearAll,
}: Props) {
    return (
        <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
            {/* dışarı tıklayınca kapansın */}
            <Pressable style={styles.overlay} onPress={onClose}>
                {/* içeriğe tıklayınca overlay kapatmasın */}
                <Pressable style={styles.sheet} onPress={() => { }}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.title}>Filtreler</Text>

                        {/* Header sağındaki ✕ : filtreleri temizle + kapat */}
                        <TouchableOpacity
                            onPress={onClearAll}
                            style={styles.clearBtn}
                            hitSlop={10}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.clearText}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Filtreler */}
                    <Row label="⭐ Önemli" active={filters.important} onPress={onToggleImportant} />
                    <Row label="☑️ Checklist" active={filters.checklist} onPress={onToggleChecklist} />
                    <Row label="🕒 En yeniler" active={filters.newest} onPress={onToggleNewest} />
                </Pressable>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.35)",
        justifyContent: "center",
        alignItems: "center",
        padding: 18,
    },
    sheet: {
        width: "100%",
        maxWidth: 420,
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 14,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 10,
        paddingHorizontal: 4,
    },
    title: {
        fontSize: 16,
        fontWeight: "700",
        color: "#111",
    },
    clearBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: "center",
        justifyContent: "center",
    },
    clearText: {
        fontSize: 18,
        color: "#111",
    },
    row: {
        height: 46,
        borderRadius: 12,
        paddingHorizontal: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#F7F8FA",
        marginTop: 10,
    },
    rowText: {
        fontSize: 15,
        color: "#222",
        fontWeight: "600",
    },
    rowTextActive: {
        color: "#111",
    },
    check: {
        fontSize: 16,
        color: "#111",
        width: 20,
        textAlign: "right",
    },
    checkActive: {
        color: "#111",
    },
});
