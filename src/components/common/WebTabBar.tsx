import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";

export function WebTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.wrapper}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          typeof options.tabBarLabel === "string"
            ? options.tabBarLabel
            : options.title ?? route.name;
        const focused = state.index === index;
        const color = focused ? theme.colors.primary : theme.colors.textMuted;

        return (
          <Pressable
            key={route.key}
            accessibilityRole="button"
            onPress={() => navigation.navigate(route.name)}
            style={styles.tab}
          >
            {route.name === "home" ? (
              <Feather color={color} name="home" size={20} />
            ) : null}
            {route.name === "stats" ? (
              <Feather color={color} name="bar-chart-2" size={20} />
            ) : null}
            {route.name === "shoe" ? (
              <MaterialCommunityIcons
                color={color}
                name="shoe-sneaker"
                size={21}
              />
            ) : null}
            {route.name === "profile" ? (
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
    height: 87,
    backgroundColor: theme.colors.surface,
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(255,255,255,0.04)",
  },
  tab: {
    width: 74,
    alignItems: "center",
    gap: 6,
  },
  label: {
    fontSize: 14,
  },
});
