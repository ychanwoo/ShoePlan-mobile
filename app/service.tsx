import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Screen } from "@/components/common/Screen";
import { theme } from "@/constants/theme";

export default function ServicePage() {
  return (
    <Screen scrollable={false} title="Terms of Service">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.muted}>최종 수정일: 2026년 3월 27일</Text>
          <Text style={styles.title}>서비스 이용약관</Text>
          <View style={styles.highlight}>
            <Text style={styles.highlightTitle}>📌 한 줄 요약</Text>
            <Text style={styles.copy}>
              본 서비스는 러닝화 수명 예측을 돕는 보조 도구입니다. 제공되는 데이터는 통계적 수치일 뿐이므로, 실제 러닝 시에는 본인의 신체 상태와 신발의 마모도를 직접 확인하시기 바랍니다.
            </Text>
          </View>
          <Text style={styles.sectionTitle}>제 1 조 (목적)</Text>
          <Text style={styles.copy}>
            본 약관은 사용자가 제공하는 러닝화 관리 및 수명 계산 서비스를 이용함에 있어, 회사와 사용자 간의 권리, 의무 및 책임사항을 규정함을 목적으로 합니다.
          </Text>
          <View style={styles.divider} />
          <Text style={styles.sectionTitle}>제 2 조 (서비스의 제공 및 변경)</Text>
          <Text style={styles.copy}>
            본 서비스는 사용자가 입력한 신체 정보와 러닝 습관을 바탕으로 러닝화의 예상 수명을 통계적으로 계산하여 제공합니다.
          </Text>
          <View style={styles.divider} />
          <Text style={styles.sectionTitle}>제 3 조 (회원의 의무)</Text>
          <Text style={styles.copy}>
            회원은 서비스를 이용할 때 본인의 정확한 정보를 입력해야 하며, 비정상적인 방법으로 서비스 시스템에 접근하거나 데이터를 조작해서는 안 됩니다.
          </Text>
          <View style={styles.divider} />
          <Text style={styles.sectionTitle}>제 4 조 (면책 조항)</Text>
          <Text style={styles.copy}>
            회사는 회원이 서비스에 입력한 정보의 정확성에 대해 책임지지 않으며, 서비스에서 제공하는 교체 권장 시기를 따르지 않거나 맹신하여 발생한 부상 및 손해에 대해 법적 책임을 지지 않습니다.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 18,
    padding: 20,
    gap: 16,
  },
  muted: {
    color: "#6B7280",
    fontSize: 12,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "700",
  },
  highlight: {
    backgroundColor: "rgba(30,127,79,0.1)",
    borderColor: "rgba(30,127,79,0.3)",
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
  },
  highlightTitle: {
    color: theme.colors.primary,
    fontWeight: "700",
    marginBottom: 6,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  copy: {
    color: theme.colors.textMuted,
    lineHeight: 22,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#374151",
  },
});
