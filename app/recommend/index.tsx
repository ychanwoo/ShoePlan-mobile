import { Redirect } from "expo-router";

export default function LegacyRecommendRedirect() {
  return <Redirect href={"/shoe/recommend" as never} />;
}
