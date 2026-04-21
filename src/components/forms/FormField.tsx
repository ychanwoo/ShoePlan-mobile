import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import { theme } from "@/constants/theme";

interface FormFieldProps extends TextInputProps {
  label: string;
  helperText?: string;
}

export function FormField({ label, helperText, style, ...props }: FormFieldProps) {
  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {helperText ? <Text style={styles.helper}>{helperText}</Text> : null}
      </View>
      <TextInput
        placeholderTextColor={theme.colors.textSubtle}
        style={[styles.input, style]}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    color: theme.colors.textMuted,
    fontSize: 13,
    fontWeight: "600",
  },
  helper: {
    color: theme.colors.textSubtle,
    fontSize: 11,
  },
  input: {
    minHeight: 50,
    borderRadius: 16,
    backgroundColor: theme.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 14,
    color: theme.colors.text,
    fontSize: 15,
  },
});
