import { useEffect } from "react";
import { router } from "expo-router";
import { AppSplash } from "@/components/common/AppSplash";
import { useAppState } from "@/providers/AppProvider";

export default function AuthCallbackPage() {
  const { token } = useAppState();

  useEffect(() => {
    if (token) {
      router.replace("/(tabs)/home");
    }
  }, [token]);

  return <AppSplash />;
}
