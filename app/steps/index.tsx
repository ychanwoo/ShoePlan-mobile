import { useEffect, useState } from "react";
import {
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "@/constants/theme";
import { BRANDS, DISTANCE_OPTIONS, MODELS } from "@/constants/options";
import {
  clearOnboardingDraft,
  getOnboardingDraft,
  setOnboardingDraft,
} from "@/storage/onboardingDraft";

type Draft = {
  height?: number;
  weight?: number;
  runningDistance?: string;
  runningDistanceCustom?: string;
  runningType?: string;
  shoeBrand?: string;
  shoeModel?: string;
  shoeAge?: string;
};

const RUNNING_TYPES = [
  "LSD (Long Slow Distance)",
  "Tempo Run",
  "Interval Training / Race",
  "Mixed Running",
];

const SHOE_AGES = [
  "1개월",
  "3개월",
  "6개월",
  "9개월",
  "12개월",
  "18개월",
  "24개월 이상",
];

export default function StepsPage() {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<Draft>({});
  const [picker, setPicker] = useState<null | "height" | "weight" | "brand" | "model">(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getOnboardingDraft<Draft>().then((saved) => {
      if (saved) setDraft(saved);
    });
  }, []);

  const updateDraft = async (next: Draft) => {
    setDraft(next);
    await setOnboardingDraft(next);
  };

  const requireStep = async () => {
    const valid =
      (step === 1 && draft.height && draft.weight) ||
      (step === 2 &&
        draft.runningDistance &&
        (draft.runningDistance !== "직접입력" || draft.runningDistanceCustom)) ||
      (step === 3 && draft.runningType) ||
      (step === 4 && draft.shoeBrand && draft.shoeModel) ||
      (step === 5 && draft.shoeAge);

    if (valid) {
      if (step === 5) {
        router.push("/steps/preview" as never);
      } else {
        setStep((current) => current + 1);
      }
      return;
    }

    const messages = [
      "",
      "신체정보를 입력해 주세요 ⚠️",
      "거리를 선택해 주세요 ⚠️",
      "러닝 유형을 선택해 주세요 ⚠️",
      "러닝화를 선택해 주세요 ⚠️",
      "사용기간을 선택해 주세요 ⚠️",
    ];
    setMessage(messages[step]);
  };

  return (
    <View style={styles.container}>
      <Image source={require("../../assets/web/logo.png")} style={styles.logo} />

      <View style={styles.processRow}>
        <Text style={styles.processTitle}>Process</Text>
        <Text style={styles.processDots}>{`${"●".repeat(step)}${"○".repeat(5 - step)}`}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {step === 1 ? (
          <View>
            <TitleBlock
              description1="체중과 체형은 러닝화 마모에 영향을 줘요"
              description2="정확하지 않아도 괜찮아요"
              title="Height / Weight"
            />
            <LinePickerRow
              label="Height"
              suffix="cm"
              value={draft.height ? String(draft.height) : "160"}
              onPress={() => setPicker("height")}
            />
            <LinePickerRow
              label="Weight"
              suffix="kg"
              value={draft.weight ? String(draft.weight) : "50"}
              onPress={() => setPicker("weight")}
            />
          </View>
        ) : null}

        {step === 2 ? (
          <View>
            <TitleBlock
              description1="한 달에 얼마나 달리시나요?"
              description2="대략적인 거리만 알아도 충분해요"
              title="Running Distance"
            />
            <View style={styles.optionList}>
              {DISTANCE_OPTIONS.map((option) => {
                const checked = draft.runningDistance === option;
                return (
                  <OptionRow
                    key={option}
                    checked={checked}
                    label={option}
                    onPress={() =>
                      updateDraft({
                        ...draft,
                        runningDistance: option,
                        runningDistanceCustom: "",
                      })
                    }
                  />
                );
              })}
              <View style={styles.optionRow}>
                <CheckMark checked={draft.runningDistance === "직접입력"} />
                <Pressable
                  onPress={() =>
                    updateDraft({
                      ...draft,
                      runningDistance: "직접입력",
                    })
                  }
                  style={styles.optionContent}
                >
                  <Text style={styles.optionLabel}>직접입력</Text>
                  <TextInput
                    keyboardType="number-pad"
                    onChangeText={(value) =>
                      updateDraft({
                        ...draft,
                        runningDistance: "직접입력",
                        runningDistanceCustom: value.replace(/[^0-9]/g, ""),
                      })
                    }
                    placeholder="____"
                    placeholderTextColor="#94A3B8"
                    style={styles.inlineInput}
                    value={draft.runningDistanceCustom ?? ""}
                  />
                  <Text style={styles.optionLabel}>km</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}

        {step === 3 ? (
          <View>
            <TitleBlock
              description1="주로 어떤 유형의 러닝을 하시나요?"
              description2="정확하지 않아도 충분해요"
              title="Running Type"
            />
            <View style={styles.optionList}>
              {RUNNING_TYPES.map((option) => (
                <OptionRow
                  key={option}
                  checked={draft.runningType === option}
                  label={option}
                  onPress={() => updateDraft({ ...draft, runningType: option })}
                />
              ))}
            </View>
          </View>
        ) : null}

        {step === 4 ? (
          <View>
            <TitleBlock
              description1="현재 신고 있는 러닝화는요?"
              description2="모델을 알면 더 정확하게 계산할 수 있어요"
              title="Running Shoe Selection"
            />
            <LinePickerRow
              label="Brand"
              value={draft.shoeBrand || "Select"}
              onPress={() => setPicker("brand")}
            />
            <LinePickerRow
              disabled={!draft.shoeBrand}
              label="Model"
              value={draft.shoeModel || "Select"}
              onPress={() => setPicker("model")}
            />
          </View>
        ) : null}

        {step === 5 ? (
          <View>
            <TitleBlock
              description1="몇 개월 동안 사용하셨나요?"
              description2="대략적인 시기만 알아도 충분해요"
              title="Shoe Age"
            />
            <View style={styles.optionList}>
              {SHOE_AGES.map((option) => (
                <OptionRow
                  key={option}
                  checked={draft.shoeAge === option}
                  label={option}
                  onPress={() => updateDraft({ ...draft, shoeAge: option })}
                />
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <View
        style={[
          styles.navigationRow,
          { bottom: Math.max(insets.bottom + 16, 36) },
        ]}
      >
        {step > 1 ? (
          <Pressable onPress={() => setStep((current) => current - 1)} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonLabel}>← Prev</Text>
          </Pressable>
        ) : (
          <View />
        )}
        <Pressable onPress={requireStep} style={styles.primaryButton}>
          <Text style={styles.primaryButtonLabel}>
            {step === 5 ? "결과보기" : "Next →"}
          </Text>
        </Pressable>
      </View>

      <PickerModal
        items={
          picker === "height"
            ? Array.from({ length: 101 }, (_, index) => String(index + 130))
            : picker === "weight"
              ? Array.from({ length: 101 }, (_, index) => String(index + 40))
              : picker === "brand"
                ? [...BRANDS]
                : picker === "model" && draft.shoeBrand
                  ? MODELS[draft.shoeBrand as keyof typeof MODELS] ?? []
                  : []
        }
        open={picker !== null}
        title={
          picker === "height"
            ? "Select height"
            : picker === "weight"
              ? "Select weight"
              : picker === "brand"
                ? "Select brand"
                : "Select model"
        }
        value={
          picker === "height"
            ? draft.height ? String(draft.height) : "160"
            : picker === "weight"
              ? draft.weight ? String(draft.weight) : "50"
              : picker === "brand"
                ? draft.shoeBrand
                : draft.shoeModel
        }
        onClose={() => setPicker(null)}
        onSelect={(value) => {
          if (picker === "height") {
            updateDraft({ ...draft, height: Number(value) });
          }
          if (picker === "weight") {
            updateDraft({ ...draft, weight: Number(value) });
          }
          if (picker === "brand") {
            updateDraft({ ...draft, shoeBrand: value, shoeModel: "" });
          }
          if (picker === "model") {
            updateDraft({ ...draft, shoeModel: value });
          }
          setPicker(null);
        }}
      />

      <MessageModal message={message} onClose={() => setMessage("")} />
    </View>
  );
}

function TitleBlock({
  description1,
  description2,
  title,
}: {
  description1: string;
  description2: string;
  title: string;
}) {
  return (
    <View style={styles.titleBlock}>
      <Text style={styles.stepTitle}>{title}</Text>
      <Text style={styles.stepDescription}>{description1}</Text>
      <Text style={styles.stepDescription}>{description2}</Text>
    </View>
  );
}

function LinePickerRow({
  disabled,
  label,
  onPress,
  suffix,
  value,
}: {
  disabled?: boolean;
  label: string;
  onPress: () => void;
  suffix?: string;
  value: string;
}) {
  return (
    <View style={styles.lineRow}>
      <Text style={[styles.lineLabel, disabled ? styles.disabledText : null]}>{label}</Text>
      <Pressable disabled={disabled} onPress={onPress} style={styles.lineValueWrap}>
        <Text style={[styles.lineValue, disabled ? styles.disabledText : null]}>
          {value}
        </Text>
        {suffix ? <Text style={styles.lineValue}>{suffix}</Text> : null}
      </Pressable>
    </View>
  );
}

function CheckMark({ checked }: { checked: boolean }) {
  return <View style={[styles.checkBox, checked ? styles.checkBoxActive : null]} />;
}

function OptionRow({
  checked,
  label,
  onPress,
}: {
  checked: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <View style={styles.optionRow}>
      <CheckMark checked={checked} />
      <Pressable onPress={onPress} style={styles.optionContent}>
        <Text style={styles.optionLabel}>{label}</Text>
      </Pressable>
    </View>
  );
}

function PickerModal({
  items,
  open,
  title,
  value,
  onClose,
  onSelect,
}: {
  items: string[];
  open: boolean;
  title: string;
  value?: string;
  onClose: () => void;
  onSelect: (value: string) => void;
}) {
  const insets = useSafeAreaInsets();
  const windowHeight = Dimensions.get("window").height;

  return (
    <Modal animationType="slide" transparent visible={open}>
      <Pressable onPress={onClose} style={styles.modalOverlay}>
        <Pressable
          onPress={(event) => event.stopPropagation()}
          style={[
            styles.sheet,
            {
              maxHeight: windowHeight * 0.78,
              paddingBottom: Math.max(insets.bottom, 14),
            },
          ]}
        >
          <Text style={styles.sheetTitle}>{title}</Text>
          <ScrollView
            contentContainerStyle={styles.sheetListContent}
            showsVerticalScrollIndicator={false}
            style={styles.sheetList}
          >
            {items.map((item) => (
              <Pressable
                key={item}
                onPress={() => onSelect(item)}
                style={[
                  styles.sheetItem,
                  value === item ? styles.sheetItemActive : null,
                ]}
              >
                <Text
                  style={[
                    styles.sheetItemLabel,
                    value === item ? styles.sheetItemLabelActive : null,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          <Pressable onPress={onClose} style={styles.sheetConfirm}>
            <Text style={styles.sheetConfirmLabel}>확인</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function MessageModal({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) {
  return (
    <Modal animationType="fade" transparent visible={Boolean(message)}>
      <Pressable onPress={onClose} style={styles.messageOverlay}>
        <View style={styles.messageCard}>
          <Text style={styles.messageText}>{message}</Text>
          <Pressable onPress={onClose} style={styles.messageButton}>
            <Text style={styles.messageButtonLabel}>확인</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 12,
    paddingTop: 20,
  },
  logo: {
    width: 100,
    height: 100,
    resizeMode: "contain",
    marginLeft: 4,
  },
  processRow: {
    flexDirection: "row",
    gap: 20,
    marginLeft: 16,
    marginTop: 12,
  },
  processTitle: {
    color: theme.colors.textMuted,
    fontSize: 24,
  },
  processDots: {
    color: theme.colors.textMuted,
    fontSize: 24,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  titleBlock: {
    marginLeft: 16,
    marginTop: 40,
  },
  stepTitle: {
    color: theme.colors.textMuted,
    fontSize: 24,
    marginBottom: 12,
  },
  stepDescription: {
    color: theme.colors.textMuted,
    fontSize: 16,
    lineHeight: 24,
  },
  lineRow: {
    marginLeft: 16,
    marginTop: 80,
    marginRight: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  lineLabel: {
    color: theme.colors.textMuted,
    fontSize: 24,
  },
  lineValueWrap: {
    minWidth: 96,
    borderBottomColor: theme.colors.textMuted,
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    paddingBottom: 6,
  },
  lineValue: {
    color: theme.colors.textMuted,
    fontSize: 20,
  },
  disabledText: {
    opacity: 0.25,
  },
  optionList: {
    marginLeft: 16,
    marginTop: 56,
    gap: 20,
  },
  optionRow: {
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
  optionContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  optionLabel: {
    color: theme.colors.textMuted,
    fontSize: 17,
  },
  inlineInput: {
    minWidth: 80,
    borderBottomWidth: 1,
    borderBottomColor: "#94A3B8",
    color: "#FFFFFF",
    textAlign: "center",
    paddingVertical: 4,
  },
  navigationRow: {
    position: "absolute",
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  primaryButton: {
    minWidth: 110,
    height: 38,
    borderRadius: 18,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  primaryButtonLabel: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  secondaryButton: {
    minWidth: 94,
    height: 38,
    borderRadius: 18,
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
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#27323A",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 24,
  },
  sheetTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  sheetList: {
    maxHeight: 380,
  },
  sheetListContent: {
    paddingBottom: 8,
  },
  sheetItem: {
    backgroundColor: "#1E293B",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
  },
  sheetItemActive: {
    backgroundColor: "#FFFFFF",
  },
  sheetItemLabel: {
    color: "#FFFFFF",
    fontSize: 15,
    lineHeight: 22,
  },
  sheetItemLabelActive: {
    color: "#000000",
  },
  sheetConfirm: {
    marginTop: 18,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetConfirmLabel: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "600",
  },
  messageOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  messageCard: {
    width: "100%",
    backgroundColor: "#1B242C",
    borderRadius: 22,
    padding: 24,
  },
  messageText: {
    color: "#FFFFFF",
    textAlign: "center",
    fontSize: 16,
    lineHeight: 24,
  },
  messageButton: {
    marginTop: 18,
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  messageButtonLabel: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
