import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Screen } from "@/components/common/Screen";
import { theme } from "@/constants/theme";

export default function PolicyPage() {
  return (
    <Screen scrollable={false} title="Privacy Policy">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.muted}>최종 수정일: 2026년 12월 14일</Text>
          <Text style={styles.title}>개인정보 처리방침</Text>
          <View style={styles.highlight}>
            <Text style={styles.highlightTitle}>사진과 러닝 기록</Text>
            <Text style={styles.copy}>
              신발별 러닝 습관과 체중을 예상 수명 계산에 사용합니다. 사진 분석을
              요청하면 양쪽 밑창 사진을 서버에 전송합니다.
            </Text>
          </View>
          <Text style={styles.sectionTitle}>1. 수집하는 개인정보 항목</Text>
          <Text style={styles.copy}>
            회사는 원활한 맞춤형 러닝화 분석을 위해 아래의 정보를 최소한으로
            수집합니다.
          </Text>
          <View style={styles.box}>
            <Text style={styles.copy}>
              소셜 로그인 식별자, 제공된 이메일, 이름과 프로필 사진
            </Text>
            <Text style={styles.copy}>
              키, 체중, 러닝 비중과 거리, 신발 정보, 별칭 및 직접 입력한 프로필
              정보
            </Text>
            <Text style={styles.copy}>
              분석 요청 시 양쪽 밑창 사진과 판정 결과
            </Text>
          </View>
          <Text style={styles.sectionTitle}>
            2. 개인정보의 수집 및 이용 목적
          </Text>
          <Text style={styles.copy}>
            수집된 정보는 체중에 따른 쿠션 마모도 보정, 러닝 타입에 맞춘 최적의
            신발 추천 및 수명 예측 알고리즘 계산, 그리고 서비스 이용 통계 분석을
            위해서만 사용됩니다.
          </Text>
          <Text style={styles.sectionTitle}>3. 개인정보의 보관 및 파기</Text>
          <Text style={styles.copy}>
            분석 사진은 비공개 저장소에 보관합니다. 로그인한 소유자가 요청하면
            5분간 유효한 사진 링크를 발급합니다. 계정 및 사진 삭제 문의는
            Profile의 Contact에서 할 수 있습니다.
          </Text>
          <Text style={styles.sectionTitle}>4. 개인정보 보호를 위한 조치</Text>
          <Text style={styles.copy}>
            회사는 사용자의 데이터를 안전하게 보호하기 위해 암호화 통신을
            사용하며, 데이터베이스 접근 권한을 엄격하게 통제하고 있습니다.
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
