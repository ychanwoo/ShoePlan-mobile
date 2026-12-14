import { ReactNode } from "react";
import { Feather } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { theme } from "@/constants/theme";

interface AppHeaderProps {
  onBack?: () => void;
  title: string;
  rightSlot?: ReactNode;
  showBackButton?: boolean;
}

export function AppHeader({
  title,
  onBack,
  rightSlot,
  showBackButton = true,
}: AppHeaderProps) {
  const router = useRouter();

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <View style={styles.side}>
          {showBackButton ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="뒤로 가기"
              hitSlop={10}
              onPress={() => {
                if (onBack) return onBack();
                if (router.canGoBack()) {
                  router.back();
                  return;
                }

                router.replace("/(tabs)/home");
              }}
              style={styles.iconButton}
            >
              <Feather
                color={theme.colors.textMuted}
                name="chevron-left"
                size={24}
              />
            </Pressable>
          ) : null}
        </View>

        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>

        <View style={[styles.side, styles.right]}>{rightSlot}</View>
      </View>
      <View style={styles.divider} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: theme.colors.header,
  },
  row: {
    minHeight: 68,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 4,
  },
  side: {
    width: 40,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  right: {
    alignItems: "flex-end",
  },
  title: {
    flex: 1,
    textAlign: "center",
    color: theme.colors.textMuted,
    fontSize: 14,
    fontWeight: "400",
  },
  iconButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.surface,
  },
});
