import { useAppState } from "@/providers/AppProvider";
import { Redirect } from "expo-router";
import { Tabs } from "expo-router";
import { WebTabBar } from "@/components/common/WebTabBar";

export default function TabsLayout() {
  const { loading, token } = useAppState();
  if (loading) return null;
  if (!token) return <Redirect href="/login" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: {
          backgroundColor: "#2F3941",
        },
      }}
      tabBar={(props) => <WebTabBar {...props} />}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: "Stats",
        }}
      />
      <Tabs.Screen
        name="shoe"
        options={{
          title: "Shoe",
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
        }}
      />
    </Tabs>
  );
}
