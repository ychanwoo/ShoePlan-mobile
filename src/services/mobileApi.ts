import * as AuthSession from "expo-auth-session";
import * as ExpoLinking from "expo-linking";
import { env } from "@/lib/env";

export type Provider = "google" | "naver" | "kakao";

export interface AuthCallbackPayload {
  errorDescription: string | null;
  mobileToken: string | null;
  provider: Provider | null;
}

function normalizeUrl(url: string) {
  const hashIndex = url.indexOf("#");
  if (hashIndex === -1) return url;

  const base = url.slice(0, hashIndex);
  const hash = url.slice(hashIndex + 1);
  return `${base}?${hash}`;
}

function getParam(value: string | string[] | null | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return typeof value === "string" ? value : null;
}

function getProviderCallbackUrl(provider: Provider) {
  return `${env.webBaseUrl.replace(/\/$/, "")}/auth/${provider}/callback`;
}

function encodeMobileState(provider: Provider, appRedirect: string) {
  return encodeURIComponent(
    JSON.stringify({
      appRedirect,
      nonce: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      provider,
      source: "shoeplan-app",
    }),
  );
}

export function getAuthRedirectUri() {
  return AuthSession.makeRedirectUri({
    scheme: env.appScheme,
    path: "auth-callback",
  });
}

export function buildProviderAuthUrl(
  provider: Provider,
  appRedirect = getAuthRedirectUri(),
) {
  const redirectUri = getProviderCallbackUrl(provider);
  const state = encodeMobileState(provider, appRedirect);

  if (provider === "google") {
    const params = new URLSearchParams({
      client_id: env.googleClientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  if (provider === "kakao") {
    const params = new URLSearchParams({
      client_id: env.kakaoClientId,
      redirect_uri: redirectUri,
      response_type: "code",
      state,
    });
    return `https://kauth.kakao.com/oauth/authorize?${params.toString()}`;
  }

  const params = new URLSearchParams({
    client_id: env.naverClientId,
    redirect_uri: redirectUri,
    response_type: "code",
    state,
  });
  return `https://nid.naver.com/oauth2.0/authorize?${params.toString()}`;
}

export function extractAuthCallbackPayload(url: string): AuthCallbackPayload {
  const parsed = ExpoLinking.parse(normalizeUrl(url));
  const provider = getParam(parsed.queryParams?.provider);

  return {
    errorDescription:
      getParam(parsed.queryParams?.error_description) ??
      getParam(parsed.queryParams?.error),
    mobileToken: getParam(parsed.queryParams?.mobileToken),
    provider:
      provider === "google" || provider === "naver" || provider === "kakao"
        ? provider
        : null,
  };
}

export async function mobileFetch<T>(
  path: string,
  token: string,
  init: RequestInit = {},
) {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${env.webBaseUrl.replace(/\/$/, "")}${path}`, {
    ...init,
    headers,
  });
  const data = (await response.json().catch(() => null)) as T | null;

  if (!response.ok) {
    const message =
      data && typeof data === "object" && "error" in data
        ? String((data as { error?: unknown }).error)
        : "ShoePlan 서버 요청에 실패했습니다.";
    throw new Error(message);
  }

  return data as T;
}
