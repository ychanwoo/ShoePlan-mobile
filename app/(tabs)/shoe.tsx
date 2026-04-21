import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from "react-native-svg";
import { Screen } from "@/components/common/Screen";
import { theme } from "@/constants/theme";

export default function ShoePage() {
  return (
    <Screen showBackButton={false} title="Shoe">
      <View style={styles.sectionRow}>
        <Feather color={theme.colors.textMuted} name="bar-chart-2" size={20} />
        <Text style={styles.sectionTitle}>Current Running Trends</Text>
      </View>

      <TrendChart />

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

function TrendChart() {
  return (
    <View style={styles.chartWrap}>
      <Svg height="219" viewBox="0 0 376 219" width="100%">
        <Rect fill="#2F3941" height="219" width="376" />
        {[0, 1, 2, 3].map((item) => (
          <Line
            key={item}
            stroke="rgba(203,213,225,0.12)"
            strokeWidth="1"
            x1="28"
            x2="350"
            y1={42 + item * 38}
            y2={42 + item * 38}
          />
        ))}
        <Path
          d="M34 165 C78 122 93 136 123 96 C152 57 178 82 204 71 C245 54 256 116 293 88 C323 65 334 72 352 48"
          fill="none"
          stroke="#1E7F4F"
          strokeLinecap="round"
          strokeWidth="5"
        />
        <Path
          d="M34 178 C82 156 103 161 134 127 C169 92 190 120 222 106 C261 90 272 145 309 120 C329 108 342 113 352 101"
          fill="none"
          stroke="#7DD3FC"
          strokeLinecap="round"
          strokeWidth="3"
        />
        {[54, 124, 204, 294, 352].map((x, index) => (
          <Circle
            key={x}
            cx={x}
            cy={[146, 96, 71, 88, 48][index]}
            fill="#2F3941"
            r="5"
            stroke="#1E7F4F"
            strokeWidth="3"
          />
        ))}
        <SvgText fill="rgba(203,213,225,0.5)" fontSize="10" x="30" y="202">
          Daily
        </SvgText>
        <SvgText fill="rgba(203,213,225,0.5)" fontSize="10" x="293" y="202">
          Racing
        </SvgText>
      </Svg>
    </View>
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
    height: 219,
    overflow: "hidden",
    marginHorizontal: -10,
    marginTop: 0,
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
