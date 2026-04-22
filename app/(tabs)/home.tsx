import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";
import { Screen } from "@/components/common/Screen";
import { HomeUsageRing } from "@/components/common/HomeUsageRing";
import { theme } from "@/constants/theme";
import { useAppState } from "@/providers/AppProvider";
import { calculateShoeLife } from "@/utils/calculateShoeLife";

export default function HomePage() {
  const { profile, currentShoe } = useAppState();
  const [infoOpen, setInfoOpen] = useState(false);
  const shoeLife = calculateShoeLife(profile, currentShoe);
  const infoButton = (
    <Pressable hitSlop={10} onPress={() => setInfoOpen(true)}>
      <Feather color={theme.colors.textMuted} name="info" size={20} />
    </Pressable>
  );

  if (!shoeLife) {
    return (
      <Screen
        showBackButton={false}
        title="Home"
        rightSlot={infoButton}
      >
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>
            러닝화와 러닝 데이터를 먼저 입력하면 Home 화면이 웹과 같은 계산 결과로 채워집니다.
          </Text>
        </View>
        <InfoModal visible={infoOpen} onClose={() => setInfoOpen(false)} />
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
      rightSlot={infoButton}
      contentStyle={styles.content}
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
        <Svg height="100%" pointerEvents="none" style={styles.accentSvg} width={150}>
          <Defs>
            <LinearGradient id="remainingWash" x1="0" x2="1" y1="0" y2="0">
              <Stop offset="0" stopColor={theme.colors.primary} stopOpacity="0" />
              <Stop offset="0.62" stopColor={theme.colors.primary} stopOpacity="0.055" />
              <Stop offset="1" stopColor={theme.colors.primary} stopOpacity="0.13" />
            </LinearGradient>
            <RadialGradient cx="1" cy="0.5" id="remainingBloom" r="0.78">
              <Stop offset="0" stopColor={theme.colors.primary} stopOpacity="0.12" />
              <Stop offset="0.58" stopColor={theme.colors.primary} stopOpacity="0.05" />
              <Stop offset="1" stopColor={theme.colors.primary} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect fill="url(#remainingWash)" height="100%" width="150" x="0" y="0" />
          <Rect fill="url(#remainingBloom)" height="100%" width="150" x="0" y="0" />
        </Svg>
        <View style={styles.metricLabelWrap}>
          <View style={[styles.dot, { backgroundColor: theme.colors.primary }]} />
          <Text style={styles.metricAccentLabel}>남은 주행 거리</Text>
        </View>
        <View style={styles.metricValueWrap}>
          <Text style={styles.metricAccentValue}>{remainingKilometers}</Text>
          <Text style={styles.metricAccentUnit}>km</Text>
        </View>
      </View>

      <InfoModal visible={infoOpen} onClose={() => setInfoOpen(false)} />
    </Screen>
  );
}

function InfoModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  return (
    <Modal animationType="fade" transparent visible={visible}>
      <Pressable onPress={onClose} style={styles.infoOverlay}>
        <Pressable onPress={(event) => event.stopPropagation()} style={styles.infoCard}>
          <InfoLine percent="80% 이상" label="아직 여유 있어요" />
          <InfoLine percent="50~80%" label="아직 사용하기 좋아요" />
          <InfoLine percent="30~50%" label="교체 시기 슬슬" />
          <InfoLine percent="30% 이하" label="새 신발 고민해볼 때" />
          <View style={styles.infoDivider} />
          <Text style={styles.infoFoot}>
            * 러닝화는 겉보다 <Text style={styles.infoStrong}>쿠션 수명</Text>이 더
            중요해요
          </Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function InfoLine({ percent, label }: { percent: string; label: string }) {
  return (
    <Text style={styles.infoLine}>
      • <Text style={styles.infoStrong}>{percent}</Text>: {label}
    </Text>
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
  content: {
    paddingTop: 0,
  },
  ringWrap: {
    alignItems: "center",
    marginTop: 100,
  },
  messageWrap: {
    alignItems: "center",
    marginTop: 52,
  },
  messageSub: {
    color: theme.colors.textMuted,
    fontWeight: "300",
  },
  messageMain: {
    color: "#FFFFFF",
    fontSize: 24,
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
    overflow: "hidden",
  },
  metricAccent: {
    position: "relative",
  },
  accentSvg: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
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
  infoOverlay: {
    flex: 1,
    alignItems: "flex-end",
    backgroundColor: "rgba(0,0,0,0.15)",
    paddingHorizontal: 20,
    paddingTop: 86,
  },
  infoCard: {
    width: 256,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#242E35",
    backgroundColor: "#3B4853",
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: "#000000",
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 12,
  },
  infoLine: {
    color: "#E5E7EB",
    fontSize: 14,
    lineHeight: 21,
  },
  infoStrong: {
    fontWeight: "700",
    color: "#F3F4F6",
  },
  infoDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#4B5563",
    marginTop: 12,
    marginBottom: 8,
  },
  infoFoot: {
    color: "#9CA3AF",
    fontSize: 12,
    lineHeight: 18,
  },
});
