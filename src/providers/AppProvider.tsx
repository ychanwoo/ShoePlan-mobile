import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as WebBrowser from "expo-web-browser";
import { Alert, Linking } from "react-native";
import {
  buildProviderAuthUrl,
  extractAuthCallbackPayload,
  getAuthRedirectUri,
  mobileFetch,
  Provider,
} from "@/services/mobileApi";
import {
  clearMobileToken,
  getLastLoggedInProvider,
  getMobileToken,
  setLastLoggedInProvider,
  setMobileToken,
} from "@/storage/mobileSession";
import {
  clearOnboardingDraft,
  getOnboardingDraft,
} from "@/storage/onboardingDraft";
import {
  getAnalysisHistory,
  setAnalysisHistory,
} from "@/storage/analysisHistory";
import {
  OutsoleAnalysis,
  ProfileFormInput,
  RunnerProfile,
  RunningShoe,
} from "@/types/domain";
import { calculateShoeLife } from "@/utils/calculateShoeLife";

WebBrowser.maybeCompleteAuthSession();

interface WebUser {
  id?: string | number;
  oauth_id: string;
  email: string | null;
  nickname: string | null;
  profile_image: string | null;
  provider: string;
}

interface UserProfileRow {
  oauth_id: string;
  runner_nickname: string | null;
  motto: string | null;
  height: number | null;
  weight: number | null;
  running_distance: string | null;
  running_distance_custom: number | null;
  running_type: string | null;
  running_place: string | null;
  shoe_pros: string[] | null;
  shoe_cons: string[] | null;
  shoe_brand: string | null;
  shoe_model: string | null;
  shoe_age: string | null;
  accumulated_distance: number | null;
  is_running: boolean | null;
  created_at?: string;
  updated_at?: string;
}

interface ApiMeResponse {
  oauthId: string;
  profile: UserProfileRow | null;
  user: WebUser | null;
}

interface ApiProfileResponse {
  profile: UserProfileRow;
  success: boolean;
}

interface SurveyDraft {
  height?: number;
  weight?: number;
  runningDistance?: string;
  runningDistanceCustom?: string;
  runningType?: string;
  shoeBrand?: string;
  shoeModel?: string;
  shoeAge?: string;
}

interface SaveStatsPayload {
  distance: string | null;
  type: string | null;
  brand: string | null;
  model: string | null;
  shoeAge: string | null;
  runningPlace: string | null;
  shoePros: string[];
  shoeCons: string[];
  isRunning: boolean;
}

interface AppContextValue {
  token: string | null;
  user: WebUser | null;
  profile: RunnerProfile | null;
  loading: boolean;
  isRefreshing: boolean;
  isSyncingDraft: boolean;
  analyses: OutsoleAnalysis[];
  currentShoe: RunningShoe | null;
  lastLoggedInProvider: string | null;
  startOauthLogin: (provider: Provider) => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshAll: () => Promise<void>;
  saveRunnerProfile: (input: ProfileFormInput) => Promise<void>;
  saveStats: (payload: SaveStatsPayload) => Promise<void>;
  runOutsoleAnalysis: (params: {
    imageUri: string;
    shoe: RunningShoe | null;
  }) => Promise<OutsoleAnalysis>;
}

const AppContext = createContext<AppContextValue | null>(null);

function normalizeProvider(provider: string | null | undefined): Provider | null {
  if (provider === "google" || provider === "kakao" || provider === "naver") {
    return provider;
  }

  return null;
}

function toNullableNumber(value: number | string | null | undefined) {
  if (value === null || value === undefined || value === "") return null;
  const next = typeof value === "number" ? value : Number(value);
  return Number.isFinite(next) ? next : null;
}

function profileFromWeb(
  user: WebUser | null,
  row: UserProfileRow | null,
): RunnerProfile | null {
  if (!user) return null;

  return {
    userId: user.oauth_id,
    email: user.email,
    runnerNickname: row?.runner_nickname ?? null,
    motto: row?.motto ?? null,
    height: row?.height ?? null,
    weight: row?.weight ?? null,
    runningDistance: row?.running_distance ?? null,
    runningDistanceCustom: row?.running_distance_custom ?? null,
    runningType: row?.running_type ?? null,
    runningPlace: row?.running_place ?? null,
    shoePros: row?.shoe_pros ?? [],
    shoeCons: row?.shoe_cons ?? [],
    shoeAge: row?.shoe_age ?? null,
    isRunning: row?.is_running ?? true,
    onboardingCompleted: Boolean(row?.shoe_brand && row?.shoe_model),
    createdAt: row?.created_at,
    updatedAt: row?.updated_at,
  };
}

function shoeFromProfile(row: UserProfileRow | null): RunningShoe | null {
  if (!row?.shoe_brand || !row?.shoe_model) return null;

  return {
    id: `${row.oauth_id}:${row.shoe_brand}:${row.shoe_model}`,
    userId: row.oauth_id,
    brand: row.shoe_brand,
    model: row.shoe_model,
    purchaseDate:
      row.updated_at?.slice(0, 10) ??
      row.created_at?.slice(0, 10) ??
      new Date().toISOString().slice(0, 10),
    initialMileage: 0,
    currentMileage: row.accumulated_distance ?? 0,
    notes: row.shoe_age ?? null,
    isActive: true,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function buildRunnerProfilePayload(input: ProfileFormInput) {
  return {
    runner_nickname: input.runnerNickname,
    motto: input.motto,
    height: input.height,
    weight: input.weight,
    running_distance: input.runningDistance,
    running_distance_custom: input.runningDistanceCustom,
    running_type: input.runningType,
    running_place: input.runningPlace,
    shoe_pros: input.shoePros,
    shoe_cons: input.shoeCons,
  };
}

export function AppProvider({ children }: PropsWithChildren) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<WebUser | null>(null);
  const [profileRow, setProfileRow] = useState<UserProfileRow | null>(null);
  const [analyses, setAnalyses] = useState<OutsoleAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSyncingDraft, setIsSyncingDraft] = useState(false);
  const [lastLoggedInProvider, setLastProvider] = useState<string | null>(null);

  const profile = useMemo(
    () => profileFromWeb(user, profileRow),
    [user, profileRow],
  );
  const currentShoe = useMemo(() => shoeFromProfile(profileRow), [profileRow]);

  const resetAuthState = async () => {
    await clearMobileToken();
    setToken(null);
    setUser(null);
    setProfileRow(null);
  };

  const refreshAllWithToken = async (nextToken: string) => {
    setIsRefreshing(true);

    try {
      const data = await mobileFetch<ApiMeResponse>("/api/mobile/me", nextToken);

      setToken(nextToken);
      setUser(data.user);
      setProfileRow(data.profile);
      return data;
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const saveRunnerProfileInternal = async (
    nextToken: string,
    input: ProfileFormInput,
  ) => {
    return mobileFetch<ApiProfileResponse>(
      "/api/mobile/profile-save",
      nextToken,
      {
        method: "POST",
        body: JSON.stringify(buildRunnerProfilePayload(input)),
      },
    );
  };

  const saveStatsInternal = async (
    nextToken: string,
    payload: SaveStatsPayload,
  ) => {
    return mobileFetch<ApiProfileResponse>("/api/mobile/update-stats", nextToken, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  };

  const syncDraftIfNeeded = async (
    nextToken: string,
    baseProfileRow: UserProfileRow | null,
  ) => {
    const draft = await getOnboardingDraft<SurveyDraft>();
    if (!draft) return;

    setIsSyncingDraft(true);

    try {
      await saveRunnerProfileInternal(nextToken, {
        runnerNickname: baseProfileRow?.runner_nickname ?? null,
        motto: baseProfileRow?.motto ?? null,
        height: toNullableNumber(draft.height),
        weight: toNullableNumber(draft.weight),
        runningDistance: draft.runningDistance ?? null,
        runningDistanceCustom: toNullableNumber(draft.runningDistanceCustom),
        runningType: draft.runningType ?? null,
        runningPlace: baseProfileRow?.running_place ?? null,
        shoePros: baseProfileRow?.shoe_pros ?? [],
        shoeCons: baseProfileRow?.shoe_cons ?? [],
      });

      await saveStatsInternal(nextToken, {
        distance: draft.runningDistance ?? null,
        type: draft.runningType ?? null,
        brand: draft.shoeBrand ?? null,
        model: draft.shoeModel ?? null,
        shoeAge: draft.shoeAge ?? null,
        runningPlace: baseProfileRow?.running_place ?? null,
        shoePros: baseProfileRow?.shoe_pros ?? [],
        shoeCons: baseProfileRow?.shoe_cons ?? [],
        isRunning: true,
      });

      await clearOnboardingDraft();
    } finally {
      setIsSyncingDraft(false);
    }
  };

  const completeAuthFromUrl = async (
    url: string,
    fallbackProvider?: Provider,
  ) => {
    const params = extractAuthCallbackPayload(url);

    if (params.errorDescription) {
      throw new Error(params.errorDescription);
    }

    if (!params.mobileToken) {
      throw new Error("앱 로그인 토큰을 받지 못했습니다.");
    }

    const nextProvider =
      params.provider ?? fallbackProvider ?? normalizeProvider(lastLoggedInProvider);

    await setMobileToken(params.mobileToken);

    if (nextProvider) {
      await setLastLoggedInProvider(nextProvider);
      setLastProvider(nextProvider);
    }

    const data = await refreshAllWithToken(params.mobileToken);
    await syncDraftIfNeeded(params.mobileToken, data.profile);
    await refreshAllWithToken(params.mobileToken);
  };

  useEffect(() => {
    getLastLoggedInProvider().then(setLastProvider).catch(console.error);
    getAnalysisHistory().then(setAnalyses).catch(console.error);

    const bootstrap = async () => {
      const storedToken = await getMobileToken();

      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        await refreshAllWithToken(storedToken);
      } catch (error) {
        console.error(error);
        await resetAuthState();
        setLoading(false);
      }
    };

    bootstrap().catch((error) => {
      console.error(error);
      setLoading(false);
    });

    const handleDeepLink = async ({ url }: { url: string }) => {
      if (!url.includes("auth-callback")) return;

      try {
        await completeAuthFromUrl(url);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "로그인 처리 중 오류가 발생했습니다.";
        Alert.alert("로그인 실패", message);
      }
    };

    const subscription = Linking.addEventListener("url", handleDeepLink);
    Linking.getInitialURL().then((url) => {
      if (url) handleDeepLink({ url }).catch(console.error);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const value: AppContextValue = {
    token,
    user,
    profile,
    loading,
    isRefreshing,
    isSyncingDraft,
    analyses,
    currentShoe,
    lastLoggedInProvider,
    startOauthLogin: async (provider) => {
      const redirectTo = getAuthRedirectUri();
      const authUrl = buildProviderAuthUrl(provider, redirectTo);

      await setLastLoggedInProvider(provider);
      setLastProvider(provider);

      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectTo);
      if (result.type === "cancel" || result.type === "dismiss") return;
      if (result.type !== "success") {
        throw new Error("로그인이 중단되었습니다.");
      }

      await completeAuthFromUrl(result.url, provider);
    },
    signOutUser: async () => {
      if (token) {
        await mobileFetch("/api/mobile/logout", token, {
          method: "POST",
        }).catch(console.error);
      }

      await resetAuthState();
      setAnalyses([]);
    },
    refreshAll: async () => {
      if (!token) {
        await resetAuthState();
        setLoading(false);
        return;
      }

      await refreshAllWithToken(token);
    },
    saveRunnerProfile: async (input) => {
      if (!token) throw new Error("로그인이 필요합니다.");

      await saveRunnerProfileInternal(token, input);
      await refreshAllWithToken(token);
    },
    saveStats: async (payload) => {
      if (!token) throw new Error("로그인이 필요합니다.");

      await saveStatsInternal(token, payload);
      await refreshAllWithToken(token);
    },
    runOutsoleAnalysis: async ({ imageUri, shoe }) => {
      if (!user) throw new Error("로그인이 필요합니다.");

      const shoeLife = calculateShoeLife(profile, shoe);
      const wearSeverity =
        !shoeLife || shoeLife.usagePercent >= 60
          ? "low"
          : shoeLife.usagePercent >= 30
            ? "medium"
            : "high";
      const dominantWearSide = profile?.runningPlace?.startsWith("Track")
        ? "inside"
        : profile?.runningPlace?.startsWith("Road")
          ? "outside"
          : "balanced";

      const result: OutsoleAnalysis = {
        id: `${Date.now()}`,
        userId: user.oauth_id,
        shoeId: shoe?.id ?? null,
        imageUrl: null,
        localImageUri: imageUri,
        dominantWearSide,
        wearSeverity,
        confidence: 0.61,
        summary:
          wearSeverity === "high"
            ? "누적 주행 거리와 현재 프로필 기준으로 마모가 꽤 진행된 상태로 추정됩니다."
            : wearSeverity === "medium"
              ? "즉시 교체 단계는 아니지만, 패턴 마모를 주기적으로 확인해보는 편이 좋습니다."
              : "현재 저장된 러닝화 수명 정보 기준으로는 급격한 마모 징후가 크지 않은 편입니다.",
        recommendation:
          wearSeverity === "high"
            ? "실제 아웃솔 사진을 밝은 곳에서 한 번 더 촬영해 비교하고, 교체 시기를 함께 검토해보세요."
            : "같은 각도에서 주기적으로 촬영해 변화량을 비교하면 더 정확한 교체 타이밍을 잡을 수 있습니다.",
        modelVersion: "shoeplan-mobile-heuristic-v1",
      };

      const next = [result, ...analyses].slice(0, 12);
      setAnalyses(next);
      await setAnalysisHistory(next);
      Alert.alert(
        "분석 완료",
        "사진 업로드 흐름과 결과 카드는 바로 테스트할 수 있게 연결해두었습니다.",
      );
      return result;
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppState must be used inside AppProvider");
  return context;
}
