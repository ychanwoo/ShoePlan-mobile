import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { Screen } from "@/components/common/Screen";
import { theme } from "@/constants/theme";
import { useAppState } from "@/providers/AppProvider";
import { mobileFetch } from "@/services/mobileApi";
import { calculateShoeLife } from "@/utils/calculateShoeLife";

interface TrendItem {
  averageShoeAgeMonths: number;
  count: number;
  isCurrent: boolean;
  label: string;
}

interface TrendsResponse {
  currentDistance: string | null;
  insight: string;
  sampleSize: number;
  trend: TrendItem[];
}

export default function ShoePage() {
  const { currentShoe, profile, token } = useAppState();
  const [trends, setTrends] = useState<TrendsResponse | null>(null);
  const [loadingTrends, setLoadingTrends] = useState(false);
  const [trendUnavailable, setTrendUnavailable] = useState(false);
  const shoeLife = calculateShoeLife(profile, currentShoe);

  useEffect(() => {
    let mounted = true;

    const loadTrends = async () => {
      if (!token) return;
      setLoadingTrends(true);

      try {
        const data = await mobileFetch<TrendsResponse>("/api/mobile/trends", token);
        if (mounted) {
          setTrends(data);
          setTrendUnavailable(false);
        }
      } catch {
        if (mounted) {
          setTrendUnavailable(true);
        }
      } finally {
        if (mounted) setLoadingTrends(false);
      }
    };

    loadTrends();
    return () => {
      mounted = false;
    };
  }, [token]);

  return (
    <Screen showBackButton={false} title="Shoe">
      <View style={styles.sectionRow}>
        <Feather color={theme.colors.textMuted} name="bar-chart-2" size={20} />
        <Text style={styles.sectionTitle}>Current Running Trends</Text>
      </View>

      <TrendChart
        loading={loadingTrends}
        shoeLife={shoeLife}
        trends={trends}
        unavailable={trendUnavailable}
      />

      <View style={styles.insightCard}>
        <View style={styles.sectionRow}>
          <Feather color={theme.colors.textMuted} name="trending-up" size={20} />
          <Text style={styles.sectionTitle}>Trend Insight</Text>
        </View>
        <View style={styles.insightList}>
          <Text style={styles.insightCopy}>
            {trends?.insight ??
              (trendUnavailable
                ? "현재 저장된 내 러닝화 정보로 수명 그래프를 먼저 보여주고 있어요. 배포가 끝나면 다른 러너 그룹 비교도 함께 표시됩니다."
                : "ShoePlan 러너들의 월 주행거리와 러닝화 사용기간 데이터를 불러오고 있어요.")}
          </Text>
          <InsightRow
            label="분석 기준"
            value={trends ? `${trends.sampleSize}명 러너` : "내 러닝화"}
            valueColor="#4ADE80"
          />
          <InsightRow
            label="내 그룹"
            value={trends?.currentDistance ?? "데이터 입력 필요"}
            valueColor="#7DD3FC"
          />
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

function TrendChart({
  loading,
  shoeLife,
  trends,
  unavailable,
}: {
  loading: boolean;
  shoeLife: ReturnType<typeof calculateShoeLife>;
  trends: TrendsResponse | null;
  unavailable: boolean;
}) {
  const items = trends?.trend ?? [];
  const maxAge = Math.max(1, ...items.map((item) => item.averageShoeAgeMonths));
  const lifeItems =
    shoeLife
      ? [
          {
            color: theme.colors.primary,
            label: "사용한 거리",
            value: shoeLife.usedDistance,
          },
          {
            color: "#7DD3FC",
            label: "남은 거리",
            value: shoeLife.remainingKilometers,
          },
        ]
      : [];
  const maxLifeDistance = Math.max(1, ...lifeItems.map((item) => item.value));

  return (
    <View style={styles.chartWrap}>
      <Text style={styles.chartTitle}>
        {items.length > 0 ? "월 주행거리별 평균 러닝화 사용기간" : "내 러닝화 수명 그래프"}
      </Text>
      <Text style={styles.chartSubtitle}>
        {items.length > 0
          ? "내 그룹은 초록색으로 표시"
          : "저장된 러닝화 정보로 계산한 현재 상태"}
      </Text>

      {loading ? (
        <View style={styles.chartLoading}>
          <ActivityIndicator color={theme.colors.primary} />
        </View>
      ) : items.length > 0 ? (
        <View style={styles.barList}>
          {items.map((item) => {
            const width =
              `${Math.max(8, (item.averageShoeAgeMonths / maxAge) * 100)}%` as `${number}%`;

            return (
              <View key={item.label} style={styles.barRow}>
                <View style={styles.barHeader}>
                  <Text style={styles.barLabel}>{item.label}</Text>
                  <Text style={styles.barValue}>
                    {item.averageShoeAgeMonths.toFixed(1)}개월 · {item.count}명
                  </Text>
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      item.isCurrent ? styles.barFillCurrent : null,
                      { width },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>
      ) : lifeItems.length > 0 ? (
        <View style={styles.barList}>
          {lifeItems.map((item) => {
            const width = `${Math.max(8, (item.value / maxLifeDistance) * 100)}%` as `${number}%`;

            return (
              <View key={item.label} style={styles.barRow}>
                <View style={styles.barHeader}>
                  <Text style={styles.barLabel}>{item.label}</Text>
                  <Text style={styles.barValue}>{item.value}km</Text>
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        backgroundColor: item.color,
                        width,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>
      ) : (
        <View style={styles.chartEmpty}>
          <Text style={styles.chartEmptyText}>
            {unavailable
              ? "트렌드 데이터를 준비 중입니다. 웹 API 배포 후 자동으로 연결됩니다."
              : "아직 그래프로 볼 수 있는 러닝화 데이터가 부족합니다."}
          </Text>
        </View>
      )}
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
  chartLoading: {
    minHeight: 140,
    alignItems: "center",
    justifyContent: "center",
  },
  chartEmpty: {
    minHeight: 140,
    alignItems: "center",
    justifyContent: "center",
  },
  chartEmptyText: {
    color: theme.colors.textMuted,
    fontSize: 13,
    textAlign: "center",
  },
  barList: {
    gap: 14,
    marginTop: 18,
  },
  barRow: {
    gap: 7,
  },
  barHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  barLabel: {
    color: "#E5E7EB",
    fontSize: 12,
    fontWeight: "600",
  },
  barValue: {
    color: theme.colors.textSubtle,
    fontSize: 11,
  },
  barTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: "rgba(15,23,42,0.45)",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: "rgba(125,211,252,0.72)",
  },
  barFillCurrent: {
    backgroundColor: theme.colors.primary,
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
