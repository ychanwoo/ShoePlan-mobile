import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { theme } from "@/constants/theme";
import { useAppState } from "@/providers/AppProvider";

type Provider = "google" | "naver" | "kakao";

export default function LoginPage() {
  const insets = useSafeAreaInsets();
  const { token, startOauthLogin, lastLoggedInProvider, isSyncingDraft } =
    useAppState();
  const [loading, setLoading] = useState<Provider | null>(null);

  useEffect(() => {
    if (token) {
      router.replace("/(tabs)/home");
    }
  }, [token]);

  const login = async (provider: Provider) => {
    if (loading) return;

    try {
      setLoading(provider);
      await startOauthLogin(provider);
    } catch (e) {
      Alert.alert(
        "로그인 실패",
        e instanceof Error ? e.message : "다시 시도해 주세요.",
      );
    } finally {
      setLoading(null);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 24),
            paddingBottom: Math.max(36, insets.bottom),
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="시작 화면으로 돌아가기"
          style={{
            alignSelf: "flex-start",
            minHeight: 44,
            justifyContent: "center",
          }}
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace("/start")
          }
        >
          <Text style={{ color: theme.colors.textMuted }}>← 이전</Text>
        </Pressable>
        <View style={styles.logoWrap}>
          <Image
            source={require("../../assets/web/logo.png")}
            style={styles.logo}
          />
        </View>

        <Text style={styles.subtitle}>1분 만에 로그인하기</Text>

        <View style={styles.buttons}>
          <ProviderButton
            active={loading === "kakao"}
            backgroundColor="#FEE500"
            icon={require("../../assets/web/kakao.png")}
            isRecent={lastLoggedInProvider === "kakao"}
            label="Login with Kakao"
            onPress={() => login("kakao")}
            textColor="#111827"
          />
          <ProviderButton
            active={loading === "google"}
            backgroundColor="#FFFFFF"
            borderColor="#D1D5DB"
            icon={require("../../assets/web/google.png")}
            isRecent={lastLoggedInProvider === "google"}
            label="Sign in with Google"
            onPress={() => login("google")}
            textColor="#111827"
          />
          <ProviderButton
            active={loading === "naver"}
            backgroundColor="#05AC4F"
            icon={require("../../assets/web/naver.png")}
            isRecent={lastLoggedInProvider === "naver"}
            label="Login with Naver"
            onPress={() => login("naver")}
            textColor="#FFFFFF"
          />
        </View>
      </ScrollView>
      {loading || isSyncingDraft ? (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <Image
              source={require("../../assets/web/logo.png")}
              style={styles.loadingLogo}
            />
            <ActivityIndicator color="#FFFFFF" size="large" />
            <Text style={styles.loadingTitle}>로그인 중입니다</Text>
            <Text style={styles.loadingBody}>
              인증이 끝나면 ShoePlan 앱 홈으로 바로 이동합니다.
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

function ProviderButton({
  active,
  backgroundColor,
  borderColor,
  icon,
  isRecent,
  label,
  onPress,
  textColor,
}: {
  active: boolean;
  backgroundColor: string;
  borderColor?: string;
  icon: number;
  isRecent: boolean;
  label: string;
  onPress: () => void;
  textColor: string;
}) {
  return (
    <View style={styles.buttonWrap}>
      {isRecent ? (
        <View style={styles.recentBubbleWrap}>
          <View style={styles.recentBubble}>
            <Text style={styles.recentBubbleText}>최근 로그인</Text>
          </View>
          <View style={styles.recentBubbleTail} />
        </View>
      ) : null}
      <Pressable
        disabled={active}
        onPress={onPress}
        style={[
          styles.button,
          {
            backgroundColor,
            borderColor: borderColor ?? backgroundColor,
            borderWidth: borderColor ? 1 : 0,
          },
        ]}
      >
        <Image source={icon} style={styles.icon} />
        <Text style={[styles.buttonLabel, { color: textColor }]}>{label}</Text>
        {active ? (
          <ActivityIndicator color={textColor} />
        ) : (
          <View style={styles.loaderGhost} />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 20,
  },
  logoWrap: {
    alignItems: "center",
    marginTop: 8,
  },
  logo: {
    width: "100%",
    maxWidth: 340,
    height: 340,
    resizeMode: "contain",
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: 14,
    textAlign: "center",
    marginTop: -10,
  },
  buttons: {
    width: "100%",
    alignItems: "center",
    marginTop: "auto",
    paddingTop: 52,
    marginBottom: 36,
    gap: 24,
  },
  buttonWrap: {
    width: "100%",
    maxWidth: 300,
  },
  recentBubbleWrap: {
    position: "absolute",
    right: 0,
    top: -28,
    alignItems: "flex-end",
    zIndex: 10,
  },
  recentBubble: {
    backgroundColor: "#1B242C",
    borderColor: "#242E35",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  recentBubbleText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  recentBubbleTail: {
    width: 10,
    height: 10,
    backgroundColor: "#1B242C",
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#242E35",
    marginTop: -5,
    marginRight: 22,
    transform: [{ rotate: "45deg" }],
  },
  button: {
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    width: 22,
    height: 22,
    resizeMode: "contain",
    marginLeft: 10,
  },
  buttonLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: "300",
    marginLeft: 54,
  },
  loaderGhost: {
    width: 20,
  },
  syncing: {
    color: theme.colors.textMuted,
    textAlign: "center",
    marginTop: -88,
    marginBottom: 40,
    fontSize: 12,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(47, 57, 65, 0.92)",
    paddingHorizontal: 24,
    zIndex: 30,
  },
  loadingCard: {
    width: "100%",
    maxWidth: 320,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#41505C",
    borderRadius: 28,
    backgroundColor: "#26313A",
    paddingHorizontal: 28,
    paddingTop: 20,
    paddingBottom: 30,
  },
  loadingLogo: {
    width: 112,
    height: 112,
    resizeMode: "contain",
    marginBottom: 6,
  },
  loadingTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    marginTop: 18,
  },
  loadingBody: {
    color: theme.colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
    textAlign: "center",
  },
});
