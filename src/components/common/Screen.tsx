import { MobileTabs } from "./WebTabBar";
import { useState, PropsWithChildren, ReactNode } from "react";
import {
  KeyboardAvoidingView,
  RefreshControl,
  Alert,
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
  shoeTabs?: boolean;
  onBack?: () => void;
  onRefresh?: () => Promise<void>;
  title?: string;
  subtitle?: string;
  scrollable?: boolean;
  rightSlot?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  showBackButton?: boolean;
}

export function Screen({
  children,
  onRefresh,
  onBack,
  shoeTabs,
  title,
  subtitle,
  scrollable = true,
  rightSlot,
  contentStyle,
  showBackButton = true,
}: ScreenProps) {
  const [refreshing, setRefreshing] = useState(false);
  const body = scrollable ? (
    <ScrollView
      removeClippedSubviews={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            tintColor="#9ee0b9"
            onRefresh={() => {
              setRefreshing(true);
              onRefresh()
                .catch(() => Alert.alert("새로고침 실패"))
                .finally(() => setRefreshing(false));
            }}
          />
        ) : undefined
      }
      contentContainerStyle={[styles.content, contentStyle]}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, { flex: 1, paddingBottom: 8 }, contentStyle]}>
      {children}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {title ? (
          <AppHeader
            onBack={onBack}
            rightSlot={rightSlot}
            showBackButton={showBackButton}
            title={title}
          />
        ) : null}
        {subtitle ? (
          <View style={styles.leadBlock}>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
        ) : null}
        {body}
      </KeyboardAvoidingView>
      {shoeTabs && <MobileTabs />}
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
    paddingBottom: 48,
  },
});
