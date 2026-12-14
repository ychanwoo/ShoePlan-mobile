import { env } from "@/lib/env";

export type Provider = "google" | "naver" | "kakao";
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly retakeSides: string[] = [],
  ) {
    super(message);
  }
}

export async function mobileFetch<T>(
  path: string,
  token: string | null,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", "Bearer " + token);
  if (typeof init.body === "string")
    headers.set("Content-Type", "application/json");
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    path === "/api/outsole/analyze"
      ? 160000
      : path === "/api/mobile/session"
        ? 35000
        : 22000,
  );
  try {
    const res = await fetch(env.webBaseUrl + path, {
      ...init,
      headers,
      credentials: "omit",
      signal: controller.signal,
    });
    const data = await res.json().catch(() => null);
    if (path === "/api/mobile/session" && res.status === 404) {
      throw new ApiError(
        "현재 서버에 앱 로그인 기능이 배포되지 않았어요. 서버 주소와 배포 상태를 확인해 주세요.",
        404,
      );
    }
    if (!res.ok || !data)
      throw new ApiError(
        data?.error ||
          data?.message ||
          (res.status === 413
            ? "사진 용량이 커요. 작은 사진으로 다시 선택해 주세요."
            : "서버 응답을 확인할 수 없어요. 잠시 후 다시 시도해 주세요."),
        res.status,
        data?.retakeSides,
      );
    return data;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError(
      controller.signal.aborted
        ? "응답이 늦어지고 있어요. 잠시 후 다시 시도해 주세요."
        : env.webBaseUrl === "http://localhost:3000"
          ? "로컬 웹 서버에 연결하지 못했어요. ShoePlan 웹에서 npm run dev를 실행해 주세요."
          : "인터넷 연결을 확인해 주세요.",
      0,
    );
  } finally {
    clearTimeout(timer);
  }
}
export function post<T>(path: string, token: string | null, body: unknown) {
  return mobileFetch<T>(path, token, {
    method: "POST",
    body: JSON.stringify(body),
  });
}
