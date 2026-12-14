export const env = {
  webBaseUrl: (
    process.env.EXPO_PUBLIC_WEB_BASE_URL || "https://shoeplan.vercel.app"
  ).replace(/\/$/, ""),
};
if (!__DEV__ && env.webBaseUrl !== "https://shoeplan.vercel.app") {
  throw new Error("Release builds require the production API.");
}
