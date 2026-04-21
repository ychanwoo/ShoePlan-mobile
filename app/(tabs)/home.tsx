import { Alert, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Screen } from "@/components/common/Screen";
import { HomeUsageRing } from "@/components/common/HomeUsageRing";
import { theme } from "@/constants/theme";
import { useAppState } from "@/providers/AppProvider";
import { calculateShoeLife } from "@/utils/calculateShoeLife";

export default function HomePage() {
  const { profile, currentShoe } = useAppState();
  const shoeLife = calculateShoeLife(profile, currentShoe);

  if (!shoeLife) {
    return (
      <Screen
        showBackButton={false}
        title="Home"
        rightSlot={<Feather color={theme.colors.textMuted} name="info" size={20} />}
      >
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>
            러닝화와 러닝 데이터를 먼저 입력하면 Home 화면이 웹과 같은 계산 결과로 채워집니다.
          </Text>
        </View>
      </Screen>
    );
  }

  const remainingKilometers = Math.max(
    0,
    shoeLife.recommendedLife - shoeLife.usedDistance,
  );

  let message = "";
  if (shoeLife.usagePercent >= 80) message = "아직 여유 있어요";
  else if (shoeLife.usagePercent >= 50) message = "아직 사용하기 좋아요";
  else if (shoeLife.usagePercent >= 30) message = "교체 시기 슬슬";
  else message = "새 신발 고민해볼 때";

  return (
    <Screen
      showBackButton={false}
      title="Home"
      rightSlot={
        <Feather
          color={theme.colors.textMuted}
          name="info"
          onPress={() =>
            Alert.alert(
              "ShoePlan",
              "Home 화면은 저장된 러닝화 정보와 프로필을 바탕으로 교체 권장 시점과 남은 주행 거리를 계산합니다.",
            )
          }
          size={20}
        />
      }
    >
      <View style={styles.ringWrap}>
        <HomeUsageRing percentage={shoeLife.usagePercent} />
      </View>

      <View style={styles.messageWrap}>
        <Text style={styles.messageSub}>{message}</Text>
        <Text style={styles.messageMain}>
          교체 권장 까지{" "}
          <Text style={styles.highlight}>{shoeLife.remainingMonths}개월</Text> 남음
        </Text>
      </View>

      <View style={styles.metricCard}>
        <View style={styles.metricLabelWrap}>
          <View style={[styles.dot, { backgroundColor: "#6B7280" }]} />
          <Text style={styles.metricLabel}>총 권장 수명</Text>
        </View>
        <View style={styles.metricValueWrap}>
          <Text style={styles.metricValue}>{shoeLife.recommendedLife}</Text>
          <Text style={styles.metricUnit}>km</Text>
        </View>
      </View>

      <View style={[styles.metricCard, styles.metricAccent]}>
        <View style={styles.metricLabelWrap}>
          <View style={[styles.dot, { backgroundColor: theme.colors.primary }]} />
          <Text style={styles.metricAccentLabel}>남은 주행 거리</Text>
        </View>
        <View style={styles.metricValueWrap}>
          <Text style={styles.metricAccentValue}>{remainingKilometers}</Text>
          <Text style={styles.metricAccentUnit}>km</Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    minHeight: 280,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    color: theme.colors.textMuted,
    textAlign: "center",
    lineHeight: 24,
  },
  ringWrap: {
    alignItems: "center",
    marginTop: 22,
  },
  messageWrap: {
    alignItems: "center",
    marginTop: 34,
  },
  messageSub: {
    color: theme.colors.textMuted,
    fontWeight: "300",
  },
  messageMain: {
    color: "#FFFFFF",
    fontSize: 30,
    marginTop: 4,
    textAlign: "center",
  },
  highlight: {
    color: theme.colors.primary,
    fontWeight: "700",
  },
  metricCard: {
    minHeight: 80,
    backgroundColor: "#242E39",
    borderRadius: 18,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metricAccent: {
    position: "relative",
  },
  metricLabelWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  metricLabel: {
    color: theme.colors.textSubtle,
    fontSize: 14,
    fontWeight: "500",
  },
  metricAccentLabel: {
    color: "#d1fae5",
    fontSize: 14,
    fontWeight: "500",
  },
  metricValueWrap: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
  },
  metricValue: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "700",
  },
  metricUnit: {
    color: theme.colors.textSubtle,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },
  metricAccentValue: {
    color: theme.colors.primary,
    fontSize: 30,
    fontWeight: "700",
  },
  metricAccentUnit: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },
});
