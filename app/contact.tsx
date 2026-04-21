import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Screen } from "@/components/common/Screen";
import { theme } from "@/constants/theme";

export default function ContactPage() {
  return (
    <Screen title="Contact Us">
      <View style={styles.greetingCard}>
        <View style={styles.iconBubble}>
          <Feather color={theme.colors.primary} name="message-circle" size={24} />
        </View>
        <Text style={styles.heading}>도움이 필요하신가요?</Text>
        <Text style={styles.copy}>
          러닝화 등록 오류, 새로운 신발 모델 추가 요청, 기타 피드백이 있다면 언제든 알려주세요. 빠르게 확인 후 반영해 드리겠습니다!
        </Text>
      </View>

      <View style={styles.mailCard}>
        <Pressable
          onPress={() => Linking.openURL("mailto:wooych4931@gmail.com")}
          style={styles.mailRow}
        >
          <View style={styles.mailLeft}>
            <Feather color={theme.colors.textMuted} name="mail" size={18} />
            <View>
              <Text style={styles.mailTitle}>이메일로 문의하기</Text>
              <Text style={styles.mailAddress}>wooych4931@gmail.com</Text>
            </View>
          </View>
          <Text style={styles.send}>보내기 →</Text>
        </Pressable>
      </View>

      <View style={styles.faqWrap}>
        <Text style={styles.faqTitle}>자주 묻는 질문</Text>
        <Text style={styles.question}>Q. 제 신발 모델이 목록에 없어요.</Text>
        <Text style={styles.answer}>
          A. 위 이메일로 브랜드와 모델명을 남겨주시면, 수명 데이터를 분석하여 다음 업데이트에 빠르게 반영해 드립니다!
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  greetingCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 18,
    padding: 24,
    alignItems: "center",
  },
  iconBubble: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(30,127,79,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  heading: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
  },
  copy: {
    color: theme.colors.textSubtle,
    textAlign: "center",
    lineHeight: 22,
  },
  mailCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 18,
    padding: 8,
  },
  mailRow: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: "transparent",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  mailLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  mailTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  mailAddress: {
    color: "#6B7280",
    fontSize: 12,
    marginTop: 4,
  },
  send: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: "500",
  },
  faqWrap: {
    paddingHorizontal: 8,
    paddingTop: 12,
  },
  faqTitle: {
    color: theme.colors.textMuted,
    fontSize: 14,
    marginBottom: 12,
  },
  question: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 6,
  },
  answer: {
    color: theme.colors.textSubtle,
    fontSize: 12,
    lineHeight: 20,
  },
});
