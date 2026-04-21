import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";

interface ChipGroupProps {
  label: string;
  options: readonly string[] | string[];
  value: string | null;
  onChange: (next: string) => void;
}

export function ChipGroup({ label, options, value, onChange }: ChipGroupProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.wrap}>
        {options.map((option) => {
          const active = value === option;
          return (
            <Pressable
              key={option}
              onPress={() => onChange(option)}
              style={[styles.chip, active ? styles.chipActive : null]}
            >
              <Text style={[styles.text, active ? styles.textActive : null]}>{option}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

interface MultiChipGroupProps {
  label: string;
  options: readonly string[] | string[];
  value: string[];
  onChange: (next: string[]) => void;
}

export function MultiChipGroup({
  label,
  options,
  value,
  onChange,
}: MultiChipGroupProps) {
  const toggle = (option: string) => {
    onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.wrap}>
        {options.map((option) => {
          const active = value.includes(option);
          return (
            <Pressable
              key={option}
              onPress={() => toggle(option)}
              style={[styles.chip, active ? styles.chipActive : null]}
            >
              <Text style={[styles.text, active ? styles.textActive : null]}>{option}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  label: {
    color: theme.colors.textMuted,
    fontSize: 13,
    fontWeight: "600",
  },
  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: theme.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  chipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  text: {
    color: theme.colors.textMuted,
    fontSize: 13,
    fontWeight: "600",
  },
  textActive: {
    color: theme.colors.text,
  },
});
