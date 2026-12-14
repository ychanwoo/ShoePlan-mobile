import { useEffect, useRef, useState, ReactNode } from "react";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { OptionModal } from "./OptionModal";

export const ui = StyleSheet.create({
  title: {
    fontSize: 19,
    lineHeight: 27,
    color: "white",
    fontWeight: "700",
    letterSpacing: -0.45,
  },
  label: { fontSize: 15, lineHeight: 22, color: "#eff5f7", fontWeight: "600" },
  muted: { fontSize: 14, lineHeight: 21, color: "#b5c3ce" },
  green: { color: "#9ee0b9", fontSize: 15, fontWeight: "600" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    justifyContent: "space-between",
  },
  panel: {
    backgroundColor: "#242e35",
    borderRadius: 18,
    padding: 18,
    gap: 16,
    borderWidth: 1,
    borderColor: "#38454d",
  },
  field: {
    borderRadius: 13,
    minHeight: 50,
    borderWidth: 1,
    borderColor: "#51616e",
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#1b242c",
    color: "white",
    fontSize: 16,
  },
  action: {
    minHeight: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    backgroundColor: "#1e7f4f",
  },
  chip: {
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#566674",
    alignItems: "center",
    justifyContent: "center",
  },
  on: { backgroundColor: "#25483b", borderColor: "#79cda3" },
  error: { color: "#ffb7ab", fontSize: 14, lineHeight: 21 },
});
export function Action({
  label,
  onPress,
  busy,
  secondary,
  disabled,
}: {
  label: string;
  onPress: () => void;
  busy?: boolean;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={busy || disabled}
      onPress={onPress}
      style={({ pressed }) => [
        ui.action,
        secondary && { backgroundColor: "#3a4852" },
        (pressed || disabled) && { opacity: 0.55 },
      ]}
    >
      {busy ? (
        <ActivityIndicator color="white" />
      ) : (
        <Text style={ui.label}>{label}</Text>
      )}
    </Pressable>
  );
}
export function Section({
  title,
  children,
  gray,
}: {
  title: string;
  children: ReactNode;
  gray?: boolean;
}) {
  return (
    <View style={ui.panel}>
      <View style={[ui.row, { justifyContent: "flex-start" }]}>
        <View
          style={{
            backgroundColor: gray ? "#87929f" : "#238557",
            height: 19,
            width: 5,
            borderRadius: 3,
          }}
        />
        <Text style={ui.title}>{title}</Text>
      </View>
      {children}
    </View>
  );
}
export function Select({
  title,
  value,
  options,
  change,
}: {
  title: string;
  value?: string | null;
  options: readonly string[];
  change: (s: string) => void;
}) {
  const [open, set] = useState(false);
  return (
    <View style={{ gap: 7 }}>
      <Text style={ui.muted}>{title}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title + " " + (value || "선택")}
        style={[ui.field, ui.row]}
        onPress={() => set(true)}
      >
        <Text style={[value ? ui.label : ui.muted, { flex: 1 }]}>
          {value || "선택해 주세요"}
        </Text>
        <Feather name="chevron-down" color="#a5b6c4" size={19} />
      </Pressable>
      <OptionModal
        title={title}
        visible={open}
        options={options}
        value={value ?? null}
        onClose={() => set(false)}
        onSelect={change}
      />
    </View>
  );
}
export function Progress({ step, total }: { step: number; total: number }) {
  const progress = useRef(
    new Animated.Value(Math.max(0, step - 1) / total),
  ).current;
  useEffect(() => {
    Animated.timing(progress, {
      toValue: step / total,
      duration: 280,
      useNativeDriver: false,
    }).start();
  }, [step, total, progress]);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: total, now: step }}
      style={{ gap: 9, marginBottom: 6 }}
    >
      <View style={ui.row}>
        <Text style={ui.label}>진행 상황</Text>
        <Text style={ui.muted}>
          {step} / {total}
        </Text>
      </View>
      <View style={{ height: 5, backgroundColor: "#46535c", borderRadius: 4 }}>
        <Animated.View
          style={{
            height: 5,
            backgroundColor: "#83d5a8",
            borderRadius: 4,
            width: progress.interpolate({
              inputRange: [0, 1],
              outputRange: ["0%", "100%"],
            }),
          }}
        />
      </View>
    </View>
  );
}
