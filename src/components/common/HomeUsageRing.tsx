import { StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";

interface HomeUsageRingProps {
  percentage: number;
}

export function HomeUsageRing({ percentage }: HomeUsageRingProps) {
  return (
    <View style={styles.outer}>
      <View style={styles.middle}>
        <View style={styles.inner}>
          <Text style={styles.value}>{percentage}%</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: 184,
    height: 184,
    borderRadius: 999,
    borderWidth: 18,
    borderColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  middle: {
    width: 138,
    height: 138,
    borderRadius: 999,
    borderWidth: 12,
    borderColor: "rgba(30,127,79,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  inner: {
    width: 96,
    height: 96,
    borderRadius: 999,
    backgroundColor: theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  value: {
    color: theme.colors.text,
    fontSize: 28,
    fontWeight: "800",
  },
});
