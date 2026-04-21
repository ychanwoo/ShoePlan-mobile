import { Image, StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";
import { OutsoleAnalysis } from "@/types/domain";

interface AnalysisResultCardProps {
  analysis: OutsoleAnalysis;
}

export function AnalysisResultCard({ analysis }: AnalysisResultCardProps) {
  return (
    <View style={styles.card}>
      {analysis.localImageUri || analysis.imageUrl ? (
        <Image
          source={{ uri: analysis.localImageUri ?? analysis.imageUrl ?? undefined }}
          style={styles.image}
        />
      ) : null}
      <Text style={styles.title}>분석 결과</Text>
      <Text style={styles.headline}>
        {analysis.dominantWearSide === "outside"
          ? "외측 마모 가능성"
          : analysis.dominantWearSide === "inside"
            ? "내측 마모 가능성"
            : analysis.dominantWearSide === "balanced"
              ? "편마모 적음"
              : "모델 연결 대기"}
      </Text>
      <Text style={styles.meta}>
        심각도 {analysis.wearSeverity.toUpperCase()} · 신뢰도{" "}
        {Math.round(analysis.confidence * 100)}%
      </Text>
      <Text style={styles.body}>{analysis.summary}</Text>
      <Text style={styles.recommendation}>{analysis.recommendation}</Text>
      <Text style={styles.version}>model: {analysis.modelVersion}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 22,
    padding: 18,
    gap: 10,
  },
  image: {
    width: "100%",
    height: 220,
    borderRadius: 18,
    backgroundColor: theme.colors.surfaceMuted,
    marginBottom: 4,
  },
  title: {
    color: theme.colors.textSubtle,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  headline: {
    color: theme.colors.text,
    fontSize: 22,
    fontWeight: "800",
  },
  meta: {
    color: theme.colors.textMuted,
    fontSize: 12,
  },
  body: {
    color: theme.colors.textMuted,
    lineHeight: 20,
  },
  recommendation: {
    color: theme.colors.text,
    lineHeight: 21,
    fontWeight: "600",
  },
  version: {
    color: theme.colors.textSubtle,
    fontSize: 11,
  },
});
