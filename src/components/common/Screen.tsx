import { PropsWithChildren, ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppHeader } from "@/components/common/AppHeader";
import { theme } from "@/constants/theme";

interface ScreenProps extends PropsWithChildren {
  title?: string;
  subtitle?: string;
  scrollable?: boolean;
  rightSlot?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  showBackButton?: boolean;
}

export function Screen({
  children,
  title,
  subtitle,
  scrollable = true,
  rightSlot,
  contentStyle,
  showBackButton = true,
}: ScreenProps) {
  const body = scrollable ? (
    <ScrollView
      contentContainerStyle={[styles.content, contentStyle]}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, contentStyle]}>{children}</View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {title ? (
          <AppHeader rightSlot={rightSlot} showBackButton={showBackButton} title={title} />
        ) : null}
        {subtitle ? (
          <View style={styles.leadBlock}>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
        ) : null}
        {body}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.header,
  },
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  leadBlock: {
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 16,
    paddingBottom: 128,
  },
});
