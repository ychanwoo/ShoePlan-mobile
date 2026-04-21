import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { Screen } from "@/components/common/Screen";
import { theme } from "@/constants/theme";

export default function ShoePage() {
  return (
    <Screen showBackButton={false} title="Shoe">
      <View style={styles.sectionRow}>
        <Feather color={theme.colors.textMuted} name="bar-chart-2" size={20} />
        <Text style={styles.sectionTitle}>Current Running Trends</Text>
      </View>

      <View style={styles.chartWrap}>
        <Image
          source={require("../../assets/web/rootImage.png")}
          style={styles.chartImage}
        />
      </View>

      <View style={styles.insightCard}>
        <View style={styles.sectionRow}>
          <Feather color={theme.colors.textMuted} name="trending-up" size={20} />
          <Text style={styles.sectionTitle}>Trend Insight</Text>
        </View>
        <View style={styles.insightList}>
          <InsightRow label="20대 러너" value="데일리화 · 레이싱화" valueColor="#4ADE80" />
          <InsightRow label="30대 러너" value="쿠셔닝 · 데일리화" valueColor="#FDE047" />
          <InsightRow label="40대 이상" value="균형형 · 안정성" valueColor="#7DD3FC" />
        </View>
      </View>

      <Text style={styles.headline}>내 러닝화 상태를 확인해보세요</Text>

      <View style={styles.actionGrid}>
        <Pressable onPress={() => router.push("/shoe/outsole" as never)} style={styles.analysisCard}>
          <Text style={styles.analysisBadge}>Analysis</Text>
          <View>
            <Text style={styles.cardTitle}>아웃솔 분석</Text>
            <Text style={styles.cardCopy}>마모 패턴 확인</Text>
          </View>
          <View style={styles.cardFooter}>
            <Text style={styles.cardFooterText}>Outsole Check</Text>
            <Text style={styles.cardArrow}>→</Text>
          </View>
        </Pressable>

        <Pressable onPress={() => router.push("/shoe/recommend" as never)} style={styles.recommendCard}>
          <Text style={styles.recommendBadge}>Recommend</Text>
          <View>
            <Text style={styles.cardTitle}>러닝화 추천</Text>
            <Text style={styles.cardCopy}>트렌드 기반 추천</Text>
          </View>
          <View style={styles.cardFooter}>
            <Text style={styles.cardFooterText}>Trend Pick</Text>
            <Text style={styles.cardArrow}>→</Text>
          </View>
        </Pressable>
      </View>
    </Screen>
  );
}

function InsightRow({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor: string;
}) {
  return (
    <View style={styles.insightRow}>
      <Text style={styles.insightLabel}>{label}</Text>
      <Text style={[styles.insightValue, { color: valueColor }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    color: theme.colors.textMuted,
    fontSize: 22,
  },
  chartWrap: {
    height: 218,
    overflow: "hidden",
    borderRadius: 12,
    marginTop: 6,
  },
  chartImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
    opacity: 0.26,
  },
  insightCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 18,
  },
  insightList: {
    gap: 12,
    marginTop: 14,
  },
  insightRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  insightLabel: {
    color: "rgba(255,255,255,0.7)",
  },
  insightValue: {
    fontWeight: "700",
  },
  headline: {
    color: "rgba(255,255,255,0.9)",
    textAlign: "center",
    fontSize: 15,
    fontWeight: "700",
    marginTop: 8,
  },
  actionGrid: {
    flexDirection: "row",
    gap: 12,
  },
  analysisCard: {
    flex: 1,
    minHeight: 172,
    borderRadius: 24,
    padding: 16,
    backgroundColor: theme.colors.primary,
    justifyContent: "space-between",
  },
  recommendCard: {
    flex: 1,
    minHeight: 172,
    borderRadius: 24,
    padding: 16,
    backgroundColor: "#27323A",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    justifyContent: "space-between",
  },
  analysisBadge: {
    alignSelf: "flex-start",
    color: "rgba(255,255,255,0.8)",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  recommendBadge: {
    alignSelf: "flex-start",
    color: "rgba(255,255,255,0.7)",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    marginTop: 18,
  },
  cardCopy: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 12,
    marginTop: 4,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  cardFooterText: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 11,
  },
  cardArrow: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 18,
  },
});
