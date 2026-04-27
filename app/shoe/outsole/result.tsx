import {
  Image,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { Screen } from "@/components/common/Screen";
import { theme } from "@/constants/theme";
import { useAppState } from "@/providers/AppProvider";
import { OutsoleAnalysis } from "@/types/domain";

const WEAR_SIDE_LABEL: Record<OutsoleAnalysis["dominantWearSide"], string> = {
  balanced: "균형",
  inside: "안쪽",
  outside: "바깥쪽",
  unknown: "확인 중",
};

const WEAR_SEVERITY_LABEL: Record<OutsoleAnalysis["wearSeverity"], string> = {
  high: "높음",
  low: "낮음",
  medium: "보통",
};

export default function OutsoleResultPage() {
  const { analyses } = useAppState();
  const result = analyses[0];

  if (!result) {
    return (
      <Screen showBackButton={false} title="Result" contentStyle={styles.emptyContent}>
        <Feather color="#94A3B8" name="alert-triangle" size={34} />
        <Text style={styles.emptyText}>결과를 불러올 수 없습니다.</Text>
        <Pressable
          onPress={() => router.replace("/shoe/outsole" as never)}
          style={styles.homeButton}
        >
          <Text style={styles.homeLabel}>다시 분석하기</Text>
        </Pressable>
      </Screen>
    );
  }

  const shareResult = () => {
    Share.share({
      message: `ShoePlan 아웃솔 분석 결과: 마모 위치 ${WEAR_SIDE_LABEL[result.dominantWearSide]}, 마모 강도 ${WEAR_SEVERITY_LABEL[result.wearSeverity]}`,
    });
  };

  return (
    <Screen showBackButton={false} title="Result" contentStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Feather color={theme.colors.primary} name="zap" size={22} />
        </View>
        <Text style={styles.heroEyebrow}>Outsole Analysis</Text>
        <Text style={styles.heroTitle}>아웃솔 분석 결과</Text>
      </View>

      {result.localImageUri ? (
        <View style={styles.imageCard}>
          <Image
            source={{ uri: result.localImageUri }}
            style={styles.resultImage}
          />
        </View>
      ) : null}

      <View style={styles.resultCard}>
        <Text style={styles.resultTitle}>최근 분석 결과</Text>
        <View style={styles.metricGrid}>
          <View style={styles.metricBox}>
            <Text style={styles.metricLabel}>마모 위치</Text>
            <Text style={styles.metricValue}>
              {WEAR_SIDE_LABEL[result.dominantWearSide]}
            </Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={styles.metricLabel}>마모 강도</Text>
            <Text style={styles.metricAccent}>
              {WEAR_SEVERITY_LABEL[result.wearSeverity]}
            </Text>
          </View>
        </View>
        <Text style={styles.resultCopy}>{result.summary}</Text>
        <Text style={styles.resultCopy}>{result.recommendation}</Text>
      </View>

      <View style={styles.buttonRow}>
        <Pressable onPress={shareResult} style={styles.shareButton}>
          <Text style={styles.shareLabel}>Share</Text>
        </Pressable>
        <Pressable
          onPress={() => router.replace("/(tabs)/home")}
          style={styles.homeButton}
        >
          <Text style={styles.homeLabel}>Go to Home</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 28,
    paddingBottom: 132,
    gap: 20,
  },
  emptyContent: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  emptyText: {
    color: "#FFFFFF",
    textAlign: "center",
  },
  hero: {
    alignItems: "center",
  },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(30,127,79,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  heroEyebrow: {
    color: "#94A3B8",
    fontSize: 14,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    marginTop: 8,
  },
  imageCard: {
    borderRadius: 18,
    backgroundColor: theme.colors.surface,
    padding: 16,
  },
  resultImage: {
    width: "100%",
    height: 232,
    borderRadius: 16,
  },
  resultCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 18,
    padding: 18,
    gap: 14,
  },
  resultTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  metricGrid: {
    flexDirection: "row",
    gap: 12,
  },
  metricBox: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: "#1B242C",
    padding: 16,
  },
  metricLabel: {
    color: "#94A3B8",
    fontSize: 12,
  },
  metricValue: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 8,
  },
  metricAccent: {
    color: theme.colors.primary,
    fontSize: 18,
    fontWeight: "600",
    marginTop: 8,
  },
  resultCopy: {
    color: "#FFFFFF",
    lineHeight: 22,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 58,
    marginTop: 2,
  },
  shareButton: {
    width: 116,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#6B7280",
    alignItems: "center",
    justifyContent: "center",
  },
  shareLabel: {
    color: "#FFFFFF",
  },
  homeButton: {
    minWidth: 116,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  homeLabel: {
    color: "#FFFFFF",
  },
});
