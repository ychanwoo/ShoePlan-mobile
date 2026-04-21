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

type ModalKey = null | "brand" | "model" | "distance" | "type";

export default function StatsPage() {
  const { currentShoe, profile, saveStats } = useAppState();
  const [open, setOpen] = useState<ModalKey>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingOpen, setPendingOpen] = useState<"brand" | "model" | null>(null);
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
          <View style={styles.ageWrap}>
            <Text style={styles.rowLabel}>Shoe Age</Text>
            <View style={styles.ageList}>
              {SHOE_AGES.map((option) => {
                const active = value.shoeAge === option;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setValue((prev) => ({ ...prev, shoeAge: option }))}
                    style={[styles.agePill, active ? styles.agePillActive : null]}
                  >
                    <Text style={[styles.ageText, active ? styles.ageTextActive : null]}>
                      {option}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </SectionCard>

        <Pressable onPress={handleSave} style={styles.saveButton}>
          <Text style={styles.saveButtonLabel}>{saving ? "Saving..." : "Save"}</Text>
        </Pressable>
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
    </Screen>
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

const styles = StyleSheet.create({
  scrollContent: {
    gap: 20,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 18,
    paddingVertical: 20,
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
    fontSize: 20,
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
  ageWrap: {
    gap: 10,
  },
  ageList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  agePill: {
    minHeight: 34,
    borderRadius: 16,
    backgroundColor: "#1B242C",
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  agePillActive: {
    backgroundColor: theme.colors.primary,
  },
  ageText: {
    color: theme.colors.textMuted,
    fontSize: 13,
  },
  ageTextActive: {
    color: "#FFFFFF",
  },
  saveButton: {
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonLabel: {
    color: "#FFFFFF",
    fontSize: 15,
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
});
