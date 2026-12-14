import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";

export function WebTabBar({ state, navigation }: BottomTabBarProps) {
  return (
    <MobileTabs
      selected={state.routes[state.index].name}
      go={(name) => navigation.navigate(name)}
    />
  );
}
export function MobileTabs({
  selected = "shoe",
  go,
}: {
  selected?: string;
  go?: (name: string) => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[styles.wrapper, { paddingBottom: Math.max(8, insets.bottom) }]}
    >
      {(["home", "stats", "shoe", "profile"] as const).map((name) => {
        const label = name[0].toUpperCase() + name.slice(1);
        const focused = selected === name;
        const color = focused ? "#91d8b1" : theme.colors.textMuted;

        return (
          <Pressable
            key={name}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            onPress={() =>
              go ? go(name) : router.dismissTo(`/(tabs)/${name}`)
            }
            style={[styles.tab, focused && { backgroundColor: "#25433b" }]}
          >
            {name === "home" ? (
              <Feather color={color} name="home" size={20} />
            ) : null}
            {name === "stats" ? (
              <Feather color={color} name="bar-chart-2" size={20} />
            ) : null}
            {name === "shoe" ? (
              <MaterialCommunityIcons
                color={color}
                name="shoe-print"
                size={21}
              />
            ) : null}
            {name === "profile" ? (
              <Feather color={color} name="user" size={20} />
            ) : null}
            <Text style={[styles.label, { color }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: theme.colors.surface,
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 7,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(255,255,255,0.04)",
  },
  tab: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 12,
    paddingVertical: 7,
    alignItems: "center",
    gap: 6,
  },
  label: {
    fontSize: 12,
  },
});
