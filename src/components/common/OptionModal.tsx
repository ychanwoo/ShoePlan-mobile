import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "@/constants/theme";

interface OptionModalProps {
  title: string;
  visible: boolean;
  options: readonly string[] | string[];
  value: string | null;
  onClose: () => void;
  onSelect: (value: string) => void;
}

export function OptionModal({
  title,
  visible,
  options,
  value,
  onClose,
  onSelect,
}: OptionModalProps) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={onClose}>
      <Pressable onPress={onClose} style={styles.overlay}>
        <Pressable
          onPress={(event) => event.stopPropagation()}
          style={[
            styles.sheet,
            {
              maxHeight: height * 0.8,
              paddingBottom: Math.max(insets.bottom, 14),
            },
          ]}
        >
          <Text style={styles.title}>{title}</Text>
          <ScrollView
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            style={styles.list}
          >
            {options.map((option) => {
              const selected = option === value;
              return (
                <Pressable
                  key={option}
                  onPress={() => {
                    onSelect(option);
                    onClose();
                  }}
                  style={[styles.option, selected ? styles.optionSelected : null]}
                >
                  <Text style={[styles.optionText, selected ? styles.optionTextSelected : null]}>
                    {option}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.64)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  sheet: {
    backgroundColor: "#1B242C",
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.colors.surface,
  },
  title: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
  },
  list: {
    maxHeight: 420,
  },
  listContent: {
    paddingBottom: 8,
  },
  option: {
    minHeight: 48,
    borderRadius: 14,
    paddingHorizontal: 14,
    justifyContent: "center",
    backgroundColor: theme.colors.surface,
    marginBottom: 10,
  },
  optionSelected: {
    backgroundColor: "rgba(30,127,79,0.18)",
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  optionText: {
    color: theme.colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  optionTextSelected: {
    color: theme.colors.text,
    fontWeight: "700",
  },
});
