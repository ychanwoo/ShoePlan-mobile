import { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";

interface ProviderLoginButtonProps {
  label: string;
  backgroundColor: string;
  textColor: string;
  icon: ReactNode;
  loading?: boolean;
  onPress: () => void | Promise<void>;
}

export function ProviderLoginButton({
  label,
  backgroundColor,
  textColor,
  icon,
  loading,
  onPress,
}: ProviderLoginButtonProps) {
  return (
    <Pressable
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor, opacity: pressed || loading ? 0.9 : 1 },
      ]}
    >
      <View style={styles.iconSlot}>{icon}</View>
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.label, { color: textColor }]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: "100%",
    height: 46,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  iconSlot: {
    position: "absolute",
    left: 28,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },
  label: {
    fontSize: 15,
    fontWeight: "300",
  },
});
