export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "",
  outsoleBucket: process.env.EXPO_PUBLIC_SUPABASE_OUTSOLE_BUCKET ?? "",
  webBaseUrl: process.env.EXPO_PUBLIC_WEB_BASE_URL ?? "https://shoeplan.vercel.app",
  googleClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ?? "",
  naverClientId: process.env.EXPO_PUBLIC_NAVER_CLIENT_ID ?? "",
  kakaoClientId: process.env.EXPO_PUBLIC_KAKAO_CLIENT_ID ?? "",
  appScheme: "shoeplanexpo",
};

export function ensureEnv() {
  if (!env.supabaseUrl || !env.supabaseAnonKey || !env.webBaseUrl) {
    throw new Error(
      "Missing Supabase environment variables. Check .env and .env.example.",
    );
  }
}
