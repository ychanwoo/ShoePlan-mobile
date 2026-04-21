import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Screen } from "@/components/common/Screen";
import { theme } from "@/constants/theme";

export default function PolicyPage() {
  return (
    <Screen scrollable={false} title="Privacy Policy">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.muted}>최종 수정일: 2026년 3월 27일</Text>
          <Text style={styles.title}>개인정보 처리방침</Text>
          <View style={styles.highlight}>
            <Text style={styles.highlightTitle}>🔒 안심하세요!</Text>
            <Text style={styles.copy}>
              수집된 키, 체중 등의 신체 데이터는 오직 사용자님의 러닝화 수명 분석 알고리즘에만 사용되며, 제3자에게 절대 제공되거나 마케팅 용도로 사용되지 않습니다.
            </Text>
          </View>
          <Text style={styles.sectionTitle}>1. 수집하는 개인정보 항목</Text>
          <Text style={styles.copy}>
            회사는 원활한 맞춤형 러닝화 분석을 위해 아래의 정보를 최소한으로 수집합니다.
          </Text>
          <View style={styles.box}>
            <Text style={styles.copy}>[필수] 소셜 로그인 식별자</Text>
            <Text style={styles.copy}>[선택] 키, 체중, 러닝 빈도, 브랜드, 모델명</Text>
          </View>
          <Text style={styles.sectionTitle}>2. 개인정보의 수집 및 이용 목적</Text>
          <Text style={styles.copy}>
            수집된 정보는 체중에 따른 쿠션 마모도 보정, 러닝 타입에 맞춘 최적의 신발 추천 및 수명 예측 알고리즘 계산, 그리고 서비스 이용 통계 분석을 위해서만 사용됩니다.
          </Text>
          <Text style={styles.sectionTitle}>3. 개인정보의 보관 및 파기</Text>
          <Text style={styles.copy}>
            사용자의 데이터는 회원 탈퇴 시 지체 없이 복구 불가능한 방법으로 파기됩니다.
          </Text>
          <Text style={styles.sectionTitle}>4. 개인정보 보호를 위한 조치</Text>
          <Text style={styles.copy}>
            회사는 사용자의 데이터를 안전하게 보호하기 위해 암호화 통신을 사용하며, 데이터베이스 접근 권한을 엄격하게 통제하고 있습니다.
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
    fontSize: 16,
    fontWeight: "600",
  },
  copy: {
    color: theme.colors.textMuted,
    lineHeight: 22,
  },
  box: {
    backgroundColor: "#1B242C",
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
});
