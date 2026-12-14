import { useState, useEffect, useRef } from "react";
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
  details?: { name: string; sub: string }[];
  title: string;
  visible: boolean;
  options: readonly string[] | string[];
  value: string | null;
  onClose: () => void;
  onSelect: (value: string) => void;
}

export function OptionModal({
  title,
  details,
  visible,
  options,
  value,
  onClose,
  onSelect,
}: OptionModalProps) {
  const list = useRef<ScrollView>(null);
  const [pending, choose] = useState(value);
  useEffect(() => {
    if (visible) choose(value);
  }, [visible, value]);
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  return (
    <Modal
      animationType="fade"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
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
          <View
            style={{
              alignSelf: "center",
              width: 36,
              height: 4,
              backgroundColor: "#556571",
              borderRadius: 4,
              marginBottom: 16,
            }}
          />
          <Text style={styles.title}>{title}</Text>
          <ScrollView
            ref={list}
            onContentSizeChange={(_, height) => {
              // Center long measurement lists without preselecting a survey answer.
              if (options.length < 30 || details) return;
              const index = options.indexOf(
                value || (title === "키 (cm)" ? "170" : "65"),
              );
              list.current?.scrollTo({
                y: (Math.max(0, index - 3) * height) / options.length,
                animated: false,
              });
            }}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            style={styles.list}
          >
            {options.map((option, index) => {
              const selected = option === (details ? pending : value);
              const entry = details?.[index];
              return (
                <Pressable
                  key={option}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    if (entry) {
                      choose(option);
                      return;
                    }
                    onSelect(option);
                    onClose();
                  }}
                  style={[
                    styles.option,
                    selected ? styles.optionSelected : null,
                    entry && {
                      paddingVertical: 12,
                      backgroundColor: selected ? "white" : "#202c3d",
                    },
                  ]}
                >
                  {entry ? (
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            fontSize: 16,
                            fontWeight: "600",
                            color: selected ? "#18212b" : "#fff",
                          }}
                        >
                          {entry.name}
                        </Text>
                        <Text
                          style={{
                            color: selected ? "#425163" : "#b9c7d7",
                            marginTop: 4,
                          }}
                        >
                          {entry.sub}
                        </Text>
                      </View>
                      {selected && <Text>✓</Text>}
                    </View>
                  ) : (
                    <Text
                      style={[
                        styles.optionText,
                        selected ? styles.optionTextSelected : null,
                      ]}
                    >
                      {option}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
          {details && (
            <Pressable
              accessibilityRole="button"
              style={[
                styles.option,
                { backgroundColor: "white", alignItems: "center" },
              ]}
              onPress={() => {
                if (pending && options.includes(pending)) onSelect(pending);
                onClose();
              }}
            >
              <Text style={{ fontWeight: "700", color: "#19212a" }}>확인</Text>
            </Pressable>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.64)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#1B242C",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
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
    backgroundColor: "#29503f",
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
