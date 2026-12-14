import { clearOnboardingDraft } from "@/storage/onboardingDraft";
import { useEffect } from "react";
import {
  Image,
  ScrollView,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { theme } from "@/constants/theme";
import { useAppState } from "@/providers/AppProvider";

export default function StartPage() {
  const { token } = useAppState();

  useEffect(() => {
    if (token) {
      router.replace("/(tabs)/home");
    }
  }, [token]);

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
    >
      <View style={styles.logoWrap}>
        <Image source={require("../assets/web/logo.png")} style={styles.logo} />
      </View>

      <View style={styles.copyBlock}>
        <Text style={styles.title}>러닝화, 아직 신어도 될까요?</Text>
        <Text style={styles.subtitle}>지금 교체 시기를 확인해 보세요</Text>
      </View>

      <Pressable
        onPress={() => router.push("/steps" as never)}
        style={styles.button}
      >
        <Text style={styles.buttonLabel}>교체 타이밍 확인하기 →</Text>
      </Pressable>
      <Pressable
        onPress={async () => {
          await clearOnboardingDraft();
          router.push("/login");
        }}
        style={{ minHeight: 48, justifyContent: "center" }}
      >
        <Text style={{ color: "#cbd5e1" }}>기존 계정으로 로그인</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 24,
    paddingTop: 44,
    paddingBottom: 34,
    alignItems: "center",
  },
  logoWrap: {
    width: "100%",
    alignItems: "center",
  },
  logo: {
    width: "100%",
    maxWidth: 300,
    height: 300,
    resizeMode: "contain",
  },
  copyBlock: {
    marginTop: 12,
    marginBottom: 32,
    alignItems: "center",
    gap: 18,
  },
  title: {
    color: "#9ee0b9",
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
  },
  subtitle: {
    color: theme.colors.text,
    fontSize: 14,
    textAlign: "center",
    paddingTop: 4,
  },
  button: {
    marginTop: "auto",
    width: 230,
    minHeight: 48,
    borderRadius: 999,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonLabel: {
    color: theme.colors.text,
    fontWeight: "600",
    fontSize: 15,
  },
});
