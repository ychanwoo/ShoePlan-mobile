import {
  getAnalysisHistory,
  setAnalysisHistory,
} from "@/storage/analysisHistory";
import type { OutsoleAnalysis } from "@/types/domain";
import { calculateShoeLife } from "@/utils/calculateShoeLife";

import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import * as WebBrowser from "expo-web-browser";
import { Alert, AppState } from "react-native";
import { ApiError, mobileFetch, post, Provider } from "@/services/mobileApi";
import type { ShoeProfile, SessionShoeData } from "@/utils/mileage";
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
import { ProfileFormInput, RunnerProfile, RunningShoe } from "@/types/domain";

WebBrowser.maybeCompleteAuthSession();

interface WebUser {
  id?: string | number;
  oauth_id: string;
  email: string | null;
  nickname: string | null;
  profile_image: string | null;
  provider: string;
}

interface UserProfileRow extends ShoeProfile {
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

type SurveyDraft = SessionShoeData & { completed?: boolean; surveyId?: string };
type ManagedShoe = {
  id: string;
  shoe_brand: string;
  shoe_model: string;
  nickname: string | null;
  is_running: boolean;
};
interface AppContextValue {
  analyses: OutsoleAnalysis[];
  runOutsoleAnalysis: (params: {
    imageUri: string;
    shoe: RunningShoe | null;
  }) => Promise<OutsoleAnalysis>;

  token: string | null;
  user: WebUser | null;
  row: UserProfileRow | null;
  profile: RunnerProfile | null;
  loading: boolean;
  authenticating: boolean;
  isSyncingDraft: boolean;
  shoes: ManagedShoe[];
  currentShoe: RunningShoe | null;
  lastLoggedInProvider: string | null;
  startOauthLogin: (provider: Provider) => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshAll: () => Promise<void>;
  saveRunnerProfile: (input: ProfileFormInput) => Promise<void>;
  saveStats: (body: Record<string, unknown>) => Promise<void>;
  manageShoe: (body: Record<string, unknown>) => Promise<void>;
  completeSurvey: (draft: SurveyDraft) => Promise<void>;
}
const AppContext = createContext<AppContextValue | null>(null);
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
    id:
      row.active_shoe_id ??
      `${row.oauth_id}:${row.shoe_brand}:${row.shoe_model}`,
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

export function AppProvider({ children }: PropsWithChildren) {
  const [token, setToken] = useState<string | null>(null);
  const active = useRef<string | null>(null);
  const [user, setUser] = useState<WebUser | null>(null);
  const [row, setRow] = useState<UserProfileRow | null>(null);
  const [analyses, setAnalyses] = useState<OutsoleAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSyncingDraft, setSync] = useState(false);
  const [lastLoggedInProvider, setLast] = useState<string | null>(null);
  const [authenticating, setAuth] = useState(false);
  const [shoes, setShoes] = useState<ManagedShoe[]>([]);
  const generation = useRef(0);
  const reset = async () => {
    generation.current++;
    active.current = null;
    setToken(null);
    setRow(null);
    setUser(null);
    setShoes([]);
    setAnalyses([]);
    await clearMobileToken();
  };
  const refresh = async (key: string) => {
    const id = ++generation.current;
    try {
      const [data, list] = await Promise.all([
        mobileFetch<ApiMeResponse>("/api/me", key),
        mobileFetch<{ shoes: ManagedShoe[]; activeShoeId: string | null }>(
          "/api/user-shoes",
          key,
        ),
      ]);
      if (id !== generation.current) return;
      if (
        !data.user ||
        (data.profile?.active_shoe_id ?? null) !== list.activeShoeId
      )
        throw new Error("신발 정보가 변경됐어요. 다시 불러와 주세요.");
      active.current = key;
      setUser(data.user);
      setRow(data.profile);
      setShoes(list.shoes);
      setToken(key);
    } catch (e) {
      if (
        id === generation.current &&
        e instanceof ApiError &&
        e.status === 401
      )
        await reset();
      throw e;
    }
  };
  useEffect(() => {
    getAnalysisHistory().then(setAnalyses).catch(console.error);
    getLastLoggedInProvider()
      .then(setLast)
      .catch(() => {});
    getMobileToken()
      .then((key) => (key ? refresh(key) : undefined))
      .catch((e) => {
        if (e.status !== 401)
          Alert.alert("연결을 확인해 주세요", e.message, [
            { text: "닫기" },
            {
              text: "다시 시도",
              onPress: () =>
                getMobileToken()
                  .then((key) => (key ? refresh(key) : undefined))
                  .catch(() => Alert.alert("다시 로그인해 주세요.")),
            },
          ]);
      })
      .finally(() => setLoading(false));
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active" && active.current)
        refresh(active.current).catch(() => {});
    });
    return () => listener.remove();
  }, []);
  const save = async (path: string, payload: unknown) => {
    if (!token) throw new Error("로그인이 필요합니다.");
    try {
      await post(path, token, payload);
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) await refresh(token);
      if (e instanceof ApiError && e.status === 401) await reset();
      throw e;
    }
    if (active.current === token) await refresh(token);
  };
  const syncSurvey = async (key: string, draft: SurveyDraft) => {
    if (!draft.completed) return;
    setSync(true);
    try {
      const { profile } = await mobileFetch<ApiMeResponse>("/api/me", key);
      let applyToExisting;
      if (profile?.shoe_model) {
        const same =
          profile.shoe_model === draft.shoeModel &&
          profile.shoe_brand === draft.shoeBrand;
        const confirmed = await new Promise<boolean>((resolve) =>
          Alert.alert(
            same ? "현재 신발에 적용할까요?" : "러닝화를 추가할까요?",
            same
              ? "누적 거리와 휴식 상태는 유지하고 설문 설정을 반영합니다."
              : "기존 신발을 보관하고 설문에 입력한 신발을 추가합니다.",
            [
              { text: "기존 정보 유지", onPress: () => resolve(false) },
              { text: same ? "적용" : "추가", onPress: () => resolve(true) },
            ],
          ),
        );
        if (!confirmed) {
          await clearOnboardingDraft();
          return;
        }
        applyToExisting = {
          updatedAt: profile.updated_at,
          shoeId: profile.active_shoe_id,
        };
      }
      await post("/api/syncSession", key, {
        sessionData: JSON.stringify(draft),
        applyToExisting,
      });
      await clearOnboardingDraft();
    } finally {
      setSync(false);
    }
  };
  const profile = profileFromWeb(user, row);
  const value: AppContextValue = {
    analyses,
    runOutsoleAnalysis: async ({ imageUri, shoe }) => {
      if (!user) throw new Error("로그인이 필요합니다.");

      const shoeLife = calculateShoeLife(profile, shoe);
      const wearSeverity =
        !shoeLife || shoeLife.usagePercent < 35
          ? "low"
          : shoeLife.usagePercent < 70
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
      return result;
    },

    token,
    user,
    profile,
    row,
    loading,
    authenticating,
    isSyncingDraft,
    shoes,
    currentShoe: shoeFromProfile(row),
    lastLoggedInProvider,
    refreshAll: async () => {
      if (token) await refresh(token);
    },
    startOauthLogin: async (provider: Provider) => {
      if (authenticating) return;
      setAuth(true);
      try {
        const path = "/api/mobile/session";
        const attempt = await post<{
          verifier: string;
          state: string;
          url: string;
        }>(path, null, { provider, action: "start" });
        if (!attempt?.state || !attempt.verifier || !attempt.url) {
          throw new Error(
            "로그인 요청에 필요한 정보를 받지 못했어요. 다시 시도해 주세요.",
          );
        }
        const result = await WebBrowser.openAuthSessionAsync(
          attempt.url,
          "shoeplanexpo://auth-callback",
        );
        if (result.type !== "success") return;
        const callback = new URL(result.url);
        if (callback.searchParams.get("error") === "cancelled") return;
        const code = callback.searchParams.get("code");
        if (
          callback.protocol !== "shoeplanexpo:" ||
          callback.host !== "auth-callback" ||
          !code ||
          callback.searchParams.get("state") !== attempt.state
        )
          throw new Error(
            "인증이 취소되었거나 만료됐어요. 다시 시도해 주세요.",
          );
        const { token: key } = await post<{ token: string }>(path, null, {
          provider,
          action: "finish",
          verifier: attempt.verifier,
          state: attempt.state,
          code,
        });
        if (!/^[A-Za-z0-9_-]{43}$/.test(key ?? "")) {
          throw new Error(
            "로그인 세션을 발급받지 못했어요. 다시 로그인해 주세요.",
          );
        }
        await setMobileToken(key);
        await setLastLoggedInProvider(provider);
        setLast(provider);
        const draft = await getOnboardingDraft<SurveyDraft>();
        if (draft?.completed) {
          try {
            await syncSurvey(key, draft);
          } catch (error) {
            if (error instanceof ApiError && error.status === 401) {
              await reset();
              throw error;
            }
            Alert.alert(
              "로그인은 완료됐지만 설문을 저장하지 못했어요",
              "홈에서 등록 정보를 확인한 뒤 다시 시도해 주세요.",
            );
          }
        }
        await refresh(key);
      } finally {
        setAuth(false);
      }
    },
    signOutUser: async () => {
      if (token) await post("/api/logout", token, {});
      await reset();
      await clearOnboardingDraft();
    },
    saveRunnerProfile: (input: ProfileFormInput) =>
      save("/api/profileSave", {
        runner_nickname: input.runnerNickname,
        motto: input.motto,
      }),
    saveStats: (payload: Record<string, unknown>) =>
      save("/api/updateStats", {
        expectedUpdatedAt: row?.updated_at,
        expectedShoeId: row?.active_shoe_id,
        ...payload,
      }),
    manageShoe: (payload: Record<string, unknown>) =>
      save("/api/user-shoes", payload),
    completeSurvey: async (draft: SurveyDraft) => {
      if (token) {
        await syncSurvey(token, draft);
        await refresh(token);
      }
    },
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("Missing AppProvider");
  return ctx;
}
