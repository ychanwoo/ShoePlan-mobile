import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import Svg, { Circle, Line, Rect, Text as SvgText } from "react-native-svg";
import { Screen } from "@/components/common/Screen";
import { theme } from "@/constants/theme";
import { useAppState } from "@/providers/AppProvider";

const MONTHLY_DISTANCE_MAP: Record<string, number> = {
  "50km 미만": 25,
  "50~100km": 75,
  "100~200km": 150,
  "200~300km": 250,
  "300km 이상": 350,
};

const SHOE_AGE_MAP: Record<string, number> = {
  "0개월": 0,
  "1개월": 1,
  "3개월": 3,
  "6개월": 6,
  "9개월": 9,
  "12개월": 12,
  "18개월": 18,
  "24개월 이상": 24,
};

export default function ShoePage() {
  const { currentShoe, profile } = useAppState();

  return (
    <Screen showBackButton={false} title="Shoe">
      <View style={styles.sectionRow}>
        <Feather color={theme.colors.textMuted} name="bar-chart-2" size={20} />
        <Text style={styles.sectionTitle}>Current Running Trends</Text>
      </View>

      <RunnerScatterPlot
        monthlyDistance={resolveMonthlyDistance(profile)}
        runningType={profile?.runningType ?? null}
        shoeAgeMonths={resolveShoeAgeMonths(profile?.shoeAge ?? currentShoe?.notes ?? null)}
      />

      <View style={styles.insightCard}>
        <View style={styles.sectionRow}>
          <Feather color={theme.colors.textMuted} name="trending-up" size={20} />
          <Text style={styles.sectionTitle}>Trend Insight</Text>
        </View>
        <View style={styles.insightList}>
          <InsightRow label="20대 러너" value="디자인 · 경량감" valueColor="#4ADE80" />
          <InsightRow label="30대 러너" value="안정형 · 쿠셔닝" valueColor="#FDE047" />
          <InsightRow label="40대 이상" value="안정성 · 내구성" valueColor="#7DD3FC" />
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

function resolveMonthlyDistance(profile: ReturnType<typeof useAppState>["profile"]) {
  if (!profile?.runningDistance) return null;
  if (profile.runningDistance === "직접입력") {
    return Number(profile.runningDistanceCustom ?? 0) || null;
  }
  return MONTHLY_DISTANCE_MAP[profile.runningDistance] ?? null;
}

function resolveShoeAgeMonths(value: string | null) {
  if (!value) return null;
  return SHOE_AGE_MAP[value] ?? null;
}

function RunnerScatterPlot({
  monthlyDistance,
  runningType,
  shoeAgeMonths,
}: {
  monthlyDistance: number | null;
  runningType: string | null;
  shoeAgeMonths: number | null;
}) {
  const hasPoint = monthlyDistance !== null && shoeAgeMonths !== null;
  const width = 328;
  const height = 190;
  const left = 40;
  const right = 18;
  const top = 18;
  const bottom = 32;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const normalizedDistance = Math.min(350, Math.max(0, monthlyDistance ?? 0));
  const normalizedAge = Math.min(24, Math.max(0, shoeAgeMonths ?? 0));
  const pointX = left + (normalizedDistance / 350) * plotWidth;
  const pointY = top + plotHeight - (normalizedAge / 24) * plotHeight;

  return (
    <View style={styles.chartWrap}>
      <Text style={styles.chartTitle}>Runner Load Map</Text>
      <Text style={styles.chartSubtitle}>월 주행거리와 신발 사용기간으로 보는 내 러닝 위치</Text>

      <Svg height={height} viewBox={`0 0 ${width} ${height}`} width="100%">
        <Rect fill="rgba(34,197,94,0.08)" height={plotHeight} width={plotWidth * 0.42} x={left} y={top} />
        <Rect fill="rgba(250,204,21,0.08)" height={plotHeight} width={plotWidth * 0.32} x={left + plotWidth * 0.42} y={top} />
        <Rect fill="rgba(248,113,113,0.08)" height={plotHeight} width={plotWidth * 0.26} x={left + plotWidth * 0.74} y={top} />

        {[0, 1, 2, 3].map((index) => {
          const y = top + (plotHeight / 3) * index;
          return (
            <Line
              key={`h-${index}`}
              stroke="rgba(203,213,225,0.13)"
              strokeWidth="1"
              x1={left}
              x2={left + plotWidth}
              y1={y}
              y2={y}
            />
          );
        })}
        {[0, 1, 2, 3].map((index) => {
          const x = left + (plotWidth / 3) * index;
          return (
            <Line
              key={`v-${index}`}
              stroke="rgba(203,213,225,0.1)"
              strokeWidth="1"
              x1={x}
              x2={x}
              y1={top}
              y2={top + plotHeight}
            />
          );
        })}

        <Line stroke="rgba(203,213,225,0.36)" strokeWidth="1.4" x1={left} x2={left} y1={top} y2={top + plotHeight} />
        <Line stroke="rgba(203,213,225,0.36)" strokeWidth="1.4" x1={left} x2={left + plotWidth} y1={top + plotHeight} y2={top + plotHeight} />

        <SvgText fill="rgba(203,213,225,0.64)" fontSize="10" x={left} y={height - 8}>0km</SvgText>
        <SvgText fill="rgba(203,213,225,0.64)" fontSize="10" x={left + plotWidth - 34} y={height - 8}>350km+</SvgText>
        <SvgText fill="rgba(203,213,225,0.64)" fontSize="10" x="4" y={top + 6}>24개월</SvgText>
        <SvgText fill="rgba(203,213,225,0.64)" fontSize="10" x="11" y={top + plotHeight}>0개월</SvgText>
        <SvgText fill="rgba(203,213,225,0.7)" fontSize="10" x={left + 18} y={top + plotHeight - 10}>Light</SvgText>
        <SvgText fill="rgba(203,213,225,0.7)" fontSize="10" x={left + plotWidth * 0.48} y={top + plotHeight - 10}>Steady</SvgText>
        <SvgText fill="rgba(203,213,225,0.7)" fontSize="10" x={left + plotWidth * 0.79} y={top + plotHeight - 10}>Heavy</SvgText>

        {hasPoint ? (
          <>
            <Line stroke="rgba(30,127,79,0.38)" strokeDasharray="4 5" strokeWidth="1.5" x1={pointX} x2={pointX} y1={top} y2={top + plotHeight} />
            <Line stroke="rgba(30,127,79,0.38)" strokeDasharray="4 5" strokeWidth="1.5" x1={left} x2={left + plotWidth} y1={pointY} y2={pointY} />
            <Circle cx={pointX} cy={pointY} fill="rgba(30,127,79,0.22)" r="15" />
            <Circle cx={pointX} cy={pointY} fill={theme.colors.primary} r="7" stroke="#E5E7EB" strokeWidth="2" />
          </>
        ) : null}
      </Svg>

      <View style={styles.chartLegend}>
        <Text style={styles.legendText}>
          {hasPoint
            ? `${monthlyDistance}km/month · ${shoeAgeMonths}개월 · ${runningType ?? "러닝 타입 미설정"}`
            : "러닝 거리와 신발 사용기간을 입력하면 내 위치가 표시됩니다."}
        </Text>
      </View>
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
    minHeight: 228,
    overflow: "hidden",
    borderRadius: 18,
    backgroundColor: "#2F3941",
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginTop: 0,
  },
  chartTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  chartSubtitle: {
    color: theme.colors.textSubtle,
    fontSize: 11,
    marginTop: 4,
  },
  chartLegend: {
    borderRadius: 12,
    backgroundColor: "rgba(15,23,42,0.22)",
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  legendText: {
    color: theme.colors.textMuted,
    fontSize: 12,
    textAlign: "center",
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
  insightCopy: {
    color: "rgba(255,255,255,0.76)",
    fontSize: 13,
    lineHeight: 20,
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
