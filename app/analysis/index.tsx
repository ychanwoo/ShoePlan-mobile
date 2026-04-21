import { Redirect } from "expo-router";

export default function LegacyAnalysisRedirect() {
  return <Redirect href={"/shoe/outsole" as never} />;
}
