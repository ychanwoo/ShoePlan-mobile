import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { theme } from "@/constants/theme";

interface HomeUsageRingProps {
  percentage: number;
}

export function HomeUsageRing({ percentage }: HomeUsageRingProps) {
  const size = 200;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <View style={[styles.outer, { height: size, width: size }]}>
      <Svg height={size} width={size} style={styles.svg}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          fill="transparent"
          r={radius}
          stroke="#2A2F35"
          strokeLinecap="round"
          strokeWidth={strokeWidth}
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          fill="transparent"
          r={radius}
          stroke={theme.colors.primary}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text style={styles.value}>{clamped}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  svg: {
    position: "absolute",
  },
  value: {
    color: theme.colors.textMuted,
    fontSize: 32,
    fontWeight: "700",
  },
});
