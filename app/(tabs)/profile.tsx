import { Alert } from "react-native";
import { useEffect, useMemo, useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { Link, router } from "expo-router";
import { Screen } from "@/components/common/Screen";
import { theme } from "@/constants/theme";
import { useAppState } from "@/providers/AppProvider";

const PROVIDER_ICONS: Record<string, number> = {
  google: require("../../assets/web/google-profile.png"),
  kakao: require("../../assets/web/kakao.png"),
  naver: require("../../assets/web/naver.png"),
};

const KAKAO_DEFAULT_PROFILE_URL =
  "https://img1.kakaocdn.net/thumb/R640x640.q70/?fname=https%3A%2F%2Ft1.kakaocdn.net%2Faccount_images%2Fdefault_profile.jpeg";

function normalizeProfileImageUrl(
  url: string | null | undefined,
  provider: string | null | undefined,
) {
  const fallbackUrl = provider === "kakao" ? KAKAO_DEFAULT_PROFILE_URL : null;
  const trimmed = url?.trim();

  if (!trimmed) return fallbackUrl;

  let normalized = trimmed.replace(/^http:\/\//, "https://");

  if (
    normalized.includes("kakaocdn.net/thumb") &&
    normalized.includes("fname=")
  ) {
    const [baseUrl, query = ""] = normalized.split("?");
    const params = new URLSearchParams(query);
    const filename = params.get("fname");

    if (filename) {
      params.set("fname", filename.replace(/^http:\/\//, "https://"));
      normalized = `${baseUrl}?${params.toString()}`;
    }
  }

  return normalized;
}

export default function ProfilePage() {
  const { profile, signOutUser, user, saveRunnerProfile } = useAppState();
  const [nickname, setNickname] = useState("");
  const [motto, setMotto] = useState("");
  const [saving, setSaving] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const profileImageUrl = normalizeProfileImageUrl(
    user?.profile_image,
    user?.provider,
  );

  useEffect(() => {
    setNickname(profile?.runnerNickname ?? "");
    setMotto(profile?.motto ?? "");
  }, [profile?.motto, profile?.runnerNickname]);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.profile_image, user?.provider]);

  const defaultNickname = useMemo(() => {
    if (!user?.oauth_id) return "Runner...";
    return `Runner${String(parseInt(user.oauth_id.slice(0, 6), 16) % 1000000).padStart(6, "0")}`;
  }, [user?.oauth_id]);

  const save = async () => {
    try {
      setSaving(true);
      await saveRunnerProfile({
        runnerNickname: nickname.trim() || null,
        motto: motto.trim() || null,
        height: profile?.height ?? null,
        weight: profile?.weight ?? null,
        runningDistance: profile?.runningDistance ?? null,
        runningDistanceCustom: profile?.runningDistanceCustom ?? null,
        runningType: profile?.runningType ?? null,
        runningPlace: profile?.runningPlace ?? null,
        shoePros: profile?.shoePros ?? [],
        shoeCons: profile?.shoeCons ?? [],
      });
    } catch (e) {
      Alert.alert(
        "저장 실패",
        e instanceof Error ? e.message : "다시 시도해 주세요.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen title="Profile" contentStyle={styles.profileContent}>
      <View style={styles.profileHeader}>
        {profileImageUrl && !avatarFailed ? (
          <Image
            onError={() => setAvatarFailed(true)}
            source={{ uri: profileImageUrl }}
            style={styles.avatarImage}
          />
        ) : (
          <View
            style={[
              styles.avatarFallback,
              user?.provider === "kakao" ? styles.kakaoAvatarFallback : null,
            ]}
          >
            {user?.provider && PROVIDER_ICONS[user.provider] ? (
              <Image
                source={PROVIDER_ICONS[user.provider]}
                style={[
                  styles.avatarProviderIcon,
                  user.provider === "kakao"
                    ? styles.kakaoAvatarProviderIcon
                    : null,
                ]}
              />
            ) : null}
          </View>
        )}
        <View style={styles.profileCopy}>
          <Text style={styles.nickname}>
            {profile?.runnerNickname ||
              user?.nickname ||
              nickname ||
              defaultNickname}
          </Text>
          <Text style={styles.email}>{user?.email || "이메일 미제공"}</Text>
        </View>
        {user?.provider && PROVIDER_ICONS[user.provider] ? (
          <Image
            source={PROVIDER_ICONS[user.provider]}
            style={styles.providerIcon}
          />
        ) : null}
      </View>

      <View style={styles.divider} />

      <View style={styles.formWrap}>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Your Runner Nickname</Text>
          <TextInput
            onChangeText={setNickname}
            placeholder={defaultNickname}
            placeholderTextColor="#6B7280"
            style={styles.input}
            value={nickname}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Your Motto</Text>
          <View style={styles.mottoRow}>
            <TextInput
              onChangeText={setMotto}
              placeholder=""
              placeholderTextColor="#6B7280"
              style={styles.textArea}
              value={motto}
            />
            <Pressable
              disabled={saving}
              onPress={save}
              style={styles.saveButton}
            >
              <Text style={styles.saveButtonLabel}>
                {saving ? "..." : "Save"}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.sectionWrap}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.aboutCard}>
          <Link href={"/policy" as never} asChild>
            <Pressable style={styles.linkRow}>
              <Feather color={theme.colors.textMuted} name="shield" size={18} />
              <Text style={styles.linkText}>Privacy Policy</Text>
            </Pressable>
          </Link>
          <View style={styles.linkDivider} />
          <Link href={"/service" as never} asChild>
            <Pressable style={styles.linkRow}>
              <Feather
                color={theme.colors.textMuted}
                name="file-text"
                size={18}
              />
              <Text style={styles.linkText}>Terms of Service</Text>
            </Pressable>
          </Link>
          <View style={styles.linkDivider} />
          <Link href={"/contact" as never} asChild>
            <Pressable style={styles.linkRow}>
              <Feather
                color={theme.colors.textMuted}
                name="help-circle"
                size={18}
              />
              <Text style={styles.linkText}>Contact</Text>
            </Pressable>
          </Link>
        </View>
      </View>

      <View style={styles.sectionWrap}>
        <Text style={styles.sectionTitle}>Account</Text>
        <Pressable
          onPress={() => setLogoutOpen(true)}
          style={styles.accountCard}
        >
          <Feather color={theme.colors.textMuted} name="log-out" size={24} />
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>
      </View>

      <Modal
        animationType="fade"
        transparent
        visible={logoutOpen}
        onRequestClose={() => setLogoutOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>로그아웃 하시겠습니까?</Text>
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setLogoutOpen(false)}
                style={styles.modalSecondary}
              >
                <Text style={styles.modalSecondaryLabel}>아니오</Text>
              </Pressable>
              <Pressable
                onPress={async () => {
                  try {
                    await signOutUser();
                  } catch {
                    Alert.alert(
                      "로그아웃 실패",
                      "연결을 확인하고 다시 시도해 주세요.",
                    );
                    return;
                  }
                  setLogoutOpen(false);
                  router.replace("/login");
                }}
                style={styles.modalPrimary}
              >
                <Text style={styles.modalPrimaryLabel}>예</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileContent: {
    paddingHorizontal: 0,
    paddingTop: 0,
    gap: 0,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 20,
    paddingHorizontal: 28,
  },
  avatarImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  avatarFallback: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#8FA68E",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarProviderIcon: {
    width: 30,
    height: 30,
    resizeMode: "contain",
  },
  kakaoAvatarFallback: {
    backgroundColor: "#FEE500",
  },
  kakaoAvatarProviderIcon: {
    width: 34,
    height: 34,
  },
  profileCopy: {
    flex: 1,
    marginLeft: 28,
    marginTop: 4,
    gap: 8,
  },
  nickname: {
    color: "#FFFFFF",
    fontSize: 16,
  },
  email: {
    color: theme.colors.textMuted,
    fontSize: 13,
  },
  providerIcon: {
    width: 30,
    height: 30,
    resizeMode: "contain",
    marginTop: 24,
    marginRight: 0,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.surface,
    marginTop: 20,
  },
  formWrap: {
    marginTop: 20,
    marginLeft: 18,
    gap: 20,
  },
  field: {
    gap: 8,
  },
  fieldLabel: {
    color: theme.colors.textMuted,
    fontSize: 14,
    fontWeight: "300",
  },
  input: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    backgroundColor: theme.colors.surface,
    color: theme.colors.textMuted,
    textAlign: "center",
  },
  mottoRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginRight: 20,
  },
  textArea: {
    flex: 1,
    height: 70,
    borderRadius: 8,
    backgroundColor: theme.colors.surface,
    color: theme.colors.textMuted,
    textAlign: "center",
    paddingHorizontal: 12,
    paddingVertical: 0,
  },
  saveButton: {
    width: 56,
    height: 28,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonLabel: {
    color: "#FFFFFF",
    fontSize: 12,
  },
  sectionWrap: {
    marginTop: 22,
  },
  sectionTitle: {
    color: theme.colors.textMuted,
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 24,
    marginBottom: 8,
  },
  aboutCard: {
    backgroundColor: theme.colors.surface,
    minHeight: 150,
    paddingHorizontal: 20,
    paddingVertical: 0,
    justifyContent: "space-between",
    width: "100%",
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 50,
    width: "100%",
  },
  linkDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(203,213,225,0.12)",
    marginLeft: 28,
  },
  linkText: {
    color: theme.colors.textMuted,
    fontSize: 16,
  },
  accountCard: {
    minHeight: 50,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: "100%",
  },
  logoutText: {
    color: theme.colors.textMuted,
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalCard: {
    width: "100%",
    borderRadius: 22,
    backgroundColor: "#1B242C",
    padding: 24,
  },
  modalTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    textAlign: "center",
    fontWeight: "600",
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
  },
  modalSecondary: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    backgroundColor: theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  modalSecondaryLabel: {
    color: theme.colors.textMuted,
  },
  modalPrimary: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  modalPrimaryLabel: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
