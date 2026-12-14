import { Redirect } from "expo-router";
import { Progress } from "@/components/common/Controls";
import { Alert } from "react-native";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/common/Screen";
import { theme } from "@/constants/theme";
import { useAppState } from "@/providers/AppProvider";

const PLACES = ["Road (아스팔트)", "Track (트랙)", "Mixed (혼합)"];
const CONS = [
  "쿠션이 부족했다",
  "쿠션이 너무 말랑했다",
  "발볼이 좁았다",
  "발볼이 넓었다",
  "발목 안정감이 부족했다",
  "무게가 무거웠다",
  "반발력이 아쉬웠다",
  "착·탈이 불편했다",
];
const PROS = [
  "쿠션감이 좋았다",
  "안정감이 있었다",
  "가볍게 느껴졌다",
  "반발력이 좋았다",
  "착용감이 편했다",
  "장거리 러닝에 편했다",
  "인터벌 러닝에 편했다",
  "통기성이 좋았다",
];

function RecommendPage() {
  const [busy, setBusy] = useState(false);
  const { profile, saveStats } = useAppState();
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [runningPlace, setRunningPlace] = useState(profile?.runningPlace ?? "");
  const [shoeCons, setShoeCons] = useState<string[]>(profile?.shoeCons ?? []);
  const [shoePros, setShoePros] = useState<string[]>(profile?.shoePros ?? []);

  const next = async () => {
    if (step === 1 && !runningPlace) {
      setMessage("러닝 장소를 선택해 주세요 ⚠️");
      return;
    }
    if (step === 2 && shoeCons.length === 0) {
      setMessage("아쉬운 점을 1개 이상 선택해 주세요 ⚠️");
      return;
    }
    if (step === 3 && shoePros.length === 0) {
      setMessage("좋은 점을 1개 이상 선택해 주세요 ⚠️");
      return;
    }

    if (step === 3) {
      if (busy) return;
      setBusy(true);
      try {
        await saveStats({ runningPlace, shoePros, shoeCons });
        router.push("/shoe/recommend/result" as never);
      } catch (e) {
        Alert.alert(
          "저장 실패",
          e instanceof Error ? e.message : "다시 시도해 주세요.",
        );
      } finally {
        setBusy(false);
      }
      return;
    }

    setStep((current) => current + 1);
  };

  return (
    <Screen
      shoeTabs
      key={step}
      onBack={step > 1 ? () => setStep(step - 1) : undefined}
      scrollable={false}
      title="Recommend"
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.lead}>
          러닝 스타일에 맞는 추천을 위해 몇 가지만 선택해 주세요
        </Text>
        <Progress step={step} total={3} />

        {step === 1 ? (
          <QuestionBlock
            lines={["주로 어디에서 러닝을 즐기시나요?"]}
            title="Running Place"
          >
            {PLACES.map((option) => (
              <CheckRow
                key={option}
                checked={runningPlace === option}
                label={option}
                onPress={() => setRunningPlace(option)}
              />
            ))}
          </QuestionBlock>
        ) : null}

        {step === 2 ? (
          <QuestionBlock
            lines={[
              "현재 신고있는 러닝화에서",
              "아쉬운 점을 골라주세요 (복수 선택 가능)",
            ]}
            title="Current Shoe - Cons"
          >
            {CONS.map((option) => (
              <CheckRow
                key={option}
                checked={shoeCons.includes(option)}
                label={option}
                onPress={() =>
                  setShoeCons((prev) =>
                    prev.includes(option)
                      ? prev.filter((item) => item !== option)
                      : [...prev, option],
                  )
                }
              />
            ))}
          </QuestionBlock>
        ) : null}

        {step === 3 ? (
          <QuestionBlock
            lines={[
              "현재 신고있는 러닝화에서",
              "좋은 점을 골라주세요 (복수 선택 가능)",
            ]}
            title="Current Shoe - Pros"
          >
            {PROS.map((option) => (
              <CheckRow
                key={option}
                checked={shoePros.includes(option)}
                label={option}
                onPress={() =>
                  setShoePros((prev) =>
                    prev.includes(option)
                      ? prev.filter((item) => item !== option)
                      : [...prev, option],
                  )
                }
              />
            ))}
          </QuestionBlock>
        ) : null}

        <View style={styles.navigationRow}>
          {step > 1 ? (
            <Pressable
              onPress={() => setStep((current) => current - 1)}
              style={styles.secondaryButton}
            >
              <Text style={styles.secondaryButtonLabel}>← Prev</Text>
            </Pressable>
          ) : (
            <View />
          )}
          <Pressable
            disabled={busy}
            onPress={next}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonLabel}>
              {busy ? "저장 중…" : step === 3 ? "결과 보기" : "Next →"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal
        animationType="fade"
        transparent
        visible={Boolean(message)}
        onRequestClose={() => setMessage("")}
      >
        <Pressable onPress={() => setMessage("")} style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalText}>{message}</Text>
            <Pressable
              onPress={() => setMessage("")}
              style={styles.modalButton}
            >
              <Text style={styles.modalButtonLabel}>확인</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </Screen>
  );
}

function QuestionBlock({
  children,
  lines,
  title,
}: {
  children: React.ReactNode;
  lines: string[];
  title: string;
}) {
  return (
    <View>
      <View style={styles.titleBlock}>
        <Text style={styles.questionTitle}>{title}</Text>
        {lines.map((line) => (
          <Text key={line} style={styles.questionLine}>
            {line}
          </Text>
        ))}
      </View>
      <View style={styles.checkList}>{children}</View>
    </View>
  );
}

function CheckRow({
  checked,
  label,
  onPress,
}: {
  checked: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.checkRow}>
      <View style={[styles.checkBox, checked ? styles.checkBoxActive : null]} />
      <Text style={styles.checkLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  lead: {
    color: theme.colors.textMuted,
    textAlign: "center",
    fontSize: 13,
    marginTop: 12,
  },
  processRow: {
    flexDirection: "row",
    gap: 20,
    marginTop: 60,
    marginLeft: 12,
  },
  processTitle: {
    color: theme.colors.textMuted,
    fontSize: 24,
  },
  processDots: {
    color: theme.colors.textMuted,
    fontSize: 24,
  },
  titleBlock: {
    marginTop: 34,
    marginLeft: 12,
  },
  questionTitle: {
    color: theme.colors.textMuted,
    fontSize: 24,
    marginBottom: 12,
  },
  questionLine: {
    color: theme.colors.textMuted,
    fontSize: 16,
    lineHeight: 24,
  },
  checkList: {
    marginTop: 56,
    marginLeft: 12,
    gap: 20,
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  checkBox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: theme.colors.textMuted,
  },
  checkBoxActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  checkLabel: {
    color: theme.colors.textMuted,
    fontSize: 17,
  },
  navigationRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 70,
    marginBottom: 120,
    paddingHorizontal: 8,
  },
  primaryButton: {
    minWidth: 108,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  primaryButtonLabel: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  secondaryButton: {
    minWidth: 94,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#6B7280",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  secondaryButtonLabel: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalCard: {
    width: "100%",
    backgroundColor: "#1B242C",
    borderRadius: 22,
    padding: 24,
  },
  modalText: {
    color: "#FFFFFF",
    textAlign: "center",
    lineHeight: 24,
    fontSize: 16,
  },
  modalButton: {
    marginTop: 18,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  modalButtonLabel: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});

export default function RecommendationRoute() {
  const { loading, token } = useAppState();
  if (loading) return null;
  return token ? <RecommendPage /> : <Redirect href="/login" />;
}
