import { StyleSheet, Text, View } from "react-native";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { theme } from "@/constants/theme";
import { RunningShoe } from "@/types/domain";
import { formatDate, formatNumber } from "@/utils/format";

interface ShoeCardProps {
  shoe: RunningShoe;
  onMakeActive: () => void;
  onMileageChange: (delta: number) => void;
}

export function ShoeCard({ shoe, onMakeActive, onMileageChange }: ShoeCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.brand}>{shoe.brand}</Text>
          <Text style={styles.model}>{shoe.model}</Text>
          <Text style={styles.meta}>구매일 {formatDate(shoe.purchaseDate)}</Text>
        </View>
        <View style={[styles.badge, shoe.isActive ? styles.badgeActive : null]}>
          <Text style={styles.badgeText}>{shoe.isActive ? "현재 착용" : "보관 중"}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View>
          <Text style={styles.metricLabel}>초기 마일리지</Text>
          <Text style={styles.metricValue}>{formatNumber(shoe.initialMileage)} km</Text>
        </View>
        <View>
          <Text style={styles.metricLabel}>현재 마일리지</Text>
          <Text style={styles.metricValue}>{formatNumber(shoe.currentMileage)} km</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <PrimaryButton label="+10km" variant="secondary" onPress={() => onMileageChange(10)} style={{ flex: 1 }} />
        <PrimaryButton label="+50km" variant="secondary" onPress={() => onMileageChange(50)} style={{ flex: 1 }} />
        {!shoe.isActive ? (
          <PrimaryButton label="대표 신발로 설정" onPress={onMakeActive} style={{ flex: 1.3 }} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 22,
    padding: 18,
    gap: 16,
  },
  topRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  brand: {
    color: theme.colors.textSubtle,
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  model: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "800",
    marginTop: 4,
  },
  meta: {
    color: theme.colors.textMuted,
    fontSize: 13,
    marginTop: 6,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: theme.colors.surfaceMuted,
  },
  badgeActive: {
    backgroundColor: "rgba(30,127,79,0.18)",
  },
  badgeText: {
    color: theme.colors.textMuted,
    fontSize: 12,
    fontWeight: "700",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  metricLabel: {
    color: theme.colors.textSubtle,
    fontSize: 12,
  },
  metricValue: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "700",
    marginTop: 4,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
});
