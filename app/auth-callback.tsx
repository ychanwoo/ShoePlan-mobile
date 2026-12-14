import { useEffect } from "react";
import { router } from "expo-router";
import { AppSplash } from "@/components/common/AppSplash";
import { useAppState } from "@/providers/AppProvider";

export default function AuthCallbackPage() {
  const { token, authenticating, loading } = useAppState();

  useEffect(() => {
    if (token) {
      router.replace("/(tabs)/home");
    } else if (!loading && !authenticating) router.replace("/login");
  }, [token, loading, authenticating]);

  return <AppSplash />;
}
