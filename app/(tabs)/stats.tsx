import { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen } from "@/components/common/Screen";
import {
  BRANDS,
  DISTANCE_OPTIONS,
  MODELS,
  RUNNING_TYPE_OPTIONS,
} from "@/constants/options";
import { theme } from "@/constants/theme";
import { useAppState } from "@/providers/AppProvider";

const SHOE_AGES = [
  "0개월",
  "1개월",
  "3개월",
  "6개월",
  "9개월",
  "12개월",
  "18개월",
  "24개월 이상",
];

type ModalKey = null | "brand" | "model" | "distance" | "type" | "shoeAge";

export default function StatsPage() {
  const { currentShoe, profile, saveStats } = useAppState();
  const [open, setOpen] = useState<ModalKey>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingOpen, setPendingOpen] = useState<"brand" | "model" | null>(null);
  const [messageOpen, setMessageOpen] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [saving, setSaving] = useState(false);
  const [isRunning, setIsRunning] = useState(true);
  const [value, setValue] = useState({
    brand: "",
    model: "",
    distance: "",
    type: "",
    shoeAge: "",
  });

  useEffect(() => {
    setValue({
      brand: currentShoe?.brand ?? "",
      model: currentShoe?.model ?? "",
      distance: profile?.runningDistance ?? "",
      type: profile?.runningType ?? "",
      shoeAge: profile?.shoeAge ?? currentShoe?.notes ?? "",
    });
    setIsRunning(profile?.isRunning ?? true);
  }, [currentShoe, profile]);

  const requestShoeChange = (type: "brand" | "model") => {
    if (value.brand || value.model) {
      setPendingOpen(type);
      setConfirmOpen(true);
      return;
    }
    setOpen(type);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await saveStats({
        distance: value.distance || null,
        type: value.type || null,
        brand: value.brand || null,
        model: value.model || null,
        shoeAge: value.shoeAge || null,
        runningPlace: profile?.runningPlace ?? null,
        shoePros: profile?.shoePros ?? [],
        shoeCons: profile?.shoeCons ?? [],
        isRunning,
      });
      setMessageText("러닝 데이터가 저장되었습니다.");
      setMessageOpen(true);
    } catch {
      setMessageText("저장 중 오류가 발생했습니다. 다시 시도해 주세요.");
      setMessageOpen(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen scrollable={false} showBackButton={false} title="Stats">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <SectionCard title="Running Profile">
          <SelectRow
            label="Running Distance"
            subtitle="(Monthly)"
            value={value.distance || "거리를 선택해주세요"}
            onPress={() => setOpen("distance")}
          />
          <SelectRow
            label="Running Type"
            value={value.type || "타입을 선택해주세요"}
            onPress={() => setOpen("type")}
          />
        </SectionCard>

        <SectionCard title="Running Shoe">
          <SelectRow
            label="Brand"
            value={value.brand || "브랜드를 선택해주세요"}
            onPress={() => requestShoeChange("brand")}
          />
          <SelectRow
            disabled={!value.brand}
            label="Model"
            value={value.model || "모델을 선택해주세요"}
            onPress={() => requestShoeChange("model")}
          />
          <SelectRow
            label="Shoe Age"
            value={value.shoeAge || "사용기간을 선택해주세요"}
            onPress={() => setOpen("shoeAge")}
          />
        </SectionCard>

        <RunningStatusCard isRunning={isRunning} onChange={setIsRunning} />

        <View style={styles.saveRow}>
          <Pressable disabled={saving} onPress={handleSave} style={styles.saveButton}>
            <Text style={styles.saveButtonLabel}>{saving ? "Saving..." : "Save"}</Text>
          </Pressable>
        </View>
      </ScrollView>

      <OptionModal
        open={open === "distance"}
        options={[...DISTANCE_OPTIONS]}
        title="Running Distance"
        value={value.distance}
        onClose={() => setOpen(null)}
        onSelect={(item) => {
          setValue((prev) => ({ ...prev, distance: item }));
          setOpen(null);
        }}
      />
      <OptionModal
        open={open === "type"}
        options={[...RUNNING_TYPE_OPTIONS]}
        title="Running Type"
        value={value.type}
        onClose={() => setOpen(null)}
        onSelect={(item) => {
          setValue((prev) => ({ ...prev, type: item }));
          setOpen(null);
        }}
      />
      <OptionModal
        open={open === "brand"}
        options={[...BRANDS]}
        title="Select brand"
        value={value.brand}
        onClose={() => setOpen(null)}
        onSelect={(item) => {
          setValue((prev) => ({
            ...prev,
            brand: item,
            model: "",
            shoeAge: "0개월",
          }));
          setOpen(null);
        }}
      />
      <OptionModal
        open={open === "model"}
        options={value.brand ? MODELS[value.brand as keyof typeof MODELS] ?? [] : []}
        title="Select model"
        value={value.model}
        onClose={() => setOpen(null)}
        onSelect={(item) => {
          setValue((prev) => ({ ...prev, model: item, shoeAge: "0개월" }));
          setOpen(null);
        }}
      />
      <OptionModal
        open={open === "shoeAge"}
        options={SHOE_AGES}
        title="Shoe Age"
        value={value.shoeAge}
        onClose={() => setOpen(null)}
        onSelect={(item) => {
          setValue((prev) => ({ ...prev, shoeAge: item }));
          setOpen(null);
        }}
      />

      <Modal animationType="fade" transparent visible={confirmOpen}>
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmCard}>
            <Text style={styles.confirmTitle}>신발 변경 알림</Text>
            <Text style={styles.confirmCopy}>
              새 러닝화로 저장하면 현재 러닝화 기준 수명 계산이 초기화됩니다.
            </Text>
            <View style={styles.confirmActions}>
              <Pressable onPress={() => setConfirmOpen(false)} style={styles.confirmSecondary}>
                <Text style={styles.confirmSecondaryLabel}>아니오</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  if (pendingOpen) setOpen(pendingOpen);
                  setPendingOpen(null);
                  setConfirmOpen(false);
                }}
                style={styles.confirmPrimary}
              >
                <Text style={styles.confirmPrimaryLabel}>예</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <MessageModal
        message={messageText}
        visible={messageOpen}
        onClose={() => setMessageOpen(false)}
      />
    </Screen>
  );
}

function RunningStatusCard({
  isRunning,
  onChange,
}: {
  isRunning: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.statusCard}>
      <View style={styles.statusHeader}>
        <View style={styles.cardHeaderCompact}>
          <View style={styles.cardAccent} />
          <Text style={styles.cardTitle}>Running Status</Text>
        </View>

        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: isRunning }}
          onPress={() => onChange(!isRunning)}
          style={[
            styles.switchTrack,
            isRunning ? styles.switchTrackActive : styles.switchTrackInactive,
          ]}
        >
          <View
            style={[
              styles.switchThumb,
              isRunning ? styles.switchThumbActive : null,
            ]}
          />
        </Pressable>
      </View>

      <View style={styles.statusActions}>
        <Pressable
          onPress={() => onChange(true)}
          style={[styles.statusButton, isRunning ? styles.statusButtonRunning : null]}
        >
          <Text
            style={[
              styles.statusButtonText,
              isRunning ? styles.statusButtonTextActive : null,
            ]}
          >
            Running
          </Text>
        </Pressable>
        <Pressable
          onPress={() => onChange(false)}
          style={[
            styles.statusButton,
            !isRunning ? styles.statusButtonBreaking : null,
          ]}
        >
          <Text
            style={[
              styles.statusButtonText,
              !isRunning ? styles.statusButtonTextActive : null,
            ]}
          >
            Breaking
          </Text>
        </Pressable>
      </View>

      {!isRunning ? (
        <View style={styles.pauseNotice}>
          <Text style={styles.pauseIcon}>⏸</Text>
          <Text style={styles.pauseText}>
            현재 휴식기입니다.{"\n"}
            <Text style={styles.pauseStrong}>러닝화 수명 차감이 일시 정지</Text>
            됩니다.
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardAccent} />
        <Text style={styles.cardTitle}>{title}</Text>
      </View>
      <View style={styles.cardBody}>{children}</View>
    </View>
  );
}

function SelectRow({
  disabled,
  label,
  onPress,
  subtitle,
  value,
}: {
  disabled?: boolean;
  label: string;
  onPress: () => void;
  subtitle?: string;
  value: string;
}) {
  return (
    <View style={styles.rowWrap}>
      <View style={styles.rowLabelWrap}>
        <Text style={styles.rowLabel}>{label}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      <Pressable
        disabled={disabled}
        onPress={onPress}
        style={[styles.selectButton, disabled ? styles.selectButtonDisabled : null]}
      >
        <Text style={[styles.selectValue, value.includes("선택") ? styles.placeholder : null]}>
          {value}
        </Text>
        <Feather color="#94A3B8" name="chevron-down" size={16} />
      </Pressable>
    </View>
  );
}

function OptionModal({
  open,
  options,
  title,
  value,
  onClose,
  onSelect,
}: {
  open: boolean;
  options: string[];
  title: string;
  value: string;
  onClose: () => void;
  onSelect: (item: string) => void;
}) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  return (
    <Modal animationType="slide" transparent visible={open}>
      <Pressable onPress={onClose} style={styles.sheetOverlay}>
        <Pressable
          onPress={(event) => event.stopPropagation()}
          style={[
            styles.sheet,
            {
              maxHeight: height * 0.78,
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
            {options.map((item) => (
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
  visible,
}: {
  message: string;
  onClose: () => void;
  visible: boolean;
}) {
  return (
    <Modal animationType="fade" transparent visible={visible}>
      <View style={styles.messageOverlay}>
        <View style={styles.messageCard}>
          <Text style={styles.messageText}>{message}</Text>
          <Pressable onPress={onClose} style={styles.messageButton}>
            <Text style={styles.messageButtonLabel}>확인</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    gap: 20,
    paddingBottom: 36,
    paddingTop: 20,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 18,
    paddingVertical: 20,
    width: 300,
    alignSelf: "center",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  cardAccent: {
    width: 6,
    height: 20,
    borderRadius: 999,
    backgroundColor: theme.colors.primary,
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  cardBody: {
    gap: 20,
    paddingHorizontal: 20,
  },
  rowWrap: {
    gap: 8,
  },
  rowLabelWrap: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  rowLabel: {
    color: theme.colors.textMuted,
    fontSize: 14,
    fontWeight: "500",
  },
  rowSubtitle: {
    color: "#6B7280",
    fontSize: 11,
    textTransform: "uppercase",
  },
  selectButton: {
    minHeight: 50,
    borderRadius: 14,
    paddingHorizontal: 16,
    backgroundColor: theme.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  selectButtonDisabled: {
    opacity: 0.4,
  },
  selectValue: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  placeholder: {
    color: "#6B7280",
  },
  saveRow: {
    width: 300,
    alignSelf: "center",
    alignItems: "flex-end",
    marginTop: -8,
  },
  saveButton: {
    width: 80,
    height: 34,
    borderRadius: 22,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonLabel: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "300",
  },
  statusCard: {
    width: 300,
    alignSelf: "center",
    borderRadius: 18,
    backgroundColor: theme.colors.surface,
    paddingVertical: 20,
  },
  statusHeader: {
    marginBottom: 16,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardHeaderCompact: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  switchTrack: {
    width: 56,
    height: 28,
    borderRadius: 999,
    padding: 4,
    justifyContent: "center",
  },
  switchTrackActive: {
    backgroundColor: theme.colors.primary,
  },
  switchTrackInactive: {
    backgroundColor: "#6B7280",
  },
  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000000",
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  switchThumbActive: {
    transform: [{ translateX: 28 }],
  },
  statusActions: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
  },
  statusButton: {
    flex: 1,
    height: 32,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.border,
  },
  statusButtonRunning: {
    backgroundColor: theme.colors.primary,
  },
  statusButtonBreaking: {
    backgroundColor: "#6B7280",
  },
  statusButtonText: {
    color: "#9CA3AF",
    fontSize: 14,
    fontWeight: "500",
  },
  statusButtonTextActive: {
    color: "#FFFFFF",
  },
  pauseNotice: {
    marginHorizontal: 20,
    marginTop: 16,
    borderWidth: 1,
    borderColor: "rgba(75,85,99,0.5)",
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.2)",
    padding: 12,
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
  },
  pauseIcon: {
    color: "rgba(251,191,36,0.9)",
    fontSize: 14,
  },
  pauseText: {
    flex: 1,
    color: "#9CA3AF",
    fontSize: 12,
    lineHeight: 18,
  },
  pauseStrong: {
    color: "#FEF3C7",
    fontWeight: "600",
  },
  sheetOverlay: {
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
    maxHeight: 320,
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
    fontWeight: "600",
  },
  confirmOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  confirmCard: {
    width: "100%",
    borderRadius: 22,
    backgroundColor: "#1B242C",
    padding: 24,
  },
  confirmTitle: {
    color: "#FFFFFF",
    textAlign: "center",
    fontSize: 18,
    fontWeight: "600",
  },
  confirmCopy: {
    color: theme.colors.textMuted,
    textAlign: "center",
    lineHeight: 22,
    marginTop: 12,
  },
  confirmActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
  },
  confirmSecondary: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    backgroundColor: theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmSecondaryLabel: {
    color: theme.colors.textMuted,
  },
  confirmPrimary: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmPrimaryLabel: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  messageOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
  },
  messageCard: {
    width: "100%",
    maxWidth: 320,
    borderRadius: 18,
    backgroundColor: "#242E35",
    paddingHorizontal: 22,
    paddingTop: 26,
    paddingBottom: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  messageText: {
    color: "#E5E7EB",
    fontSize: 15,
    lineHeight: 23,
    textAlign: "center",
    marginBottom: 22,
  },
  messageButton: {
    minWidth: 96,
    height: 38,
    borderRadius: 999,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  messageButtonLabel: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});
