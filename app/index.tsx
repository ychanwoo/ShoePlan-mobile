import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { AppSplash } from "@/components/common/AppSplash";
import { useAppState } from "@/providers/AppProvider";

export default function IndexPage() {
  const { loading, token } = useAppState();
  const [minimumElapsed, setMinimumElapsed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinimumElapsed(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  if (loading || !minimumElapsed) return <AppSplash />;
  if (!token) return <Redirect href="/start" />;
  return <Redirect href="/(tabs)/home" />;
}
