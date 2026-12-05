import type { BottomTabBarProps } from "expo-router/js-tabs";
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, type IconName } from "@/components/ui/Icon";
import { Text } from "@/components/ui/Text";
import { useTheme } from "@/theme/ThemeProvider";

const TAB_META: Record<string, { label: string; icon: IconName }> = {
  index: { label: "Home", icon: "home" },
  shifts: { label: "Shifts", icon: "calendar" },
  earnings: { label: "Earnings", icon: "analytics" },
  profile: { label: "Profile", icon: "person" },
};

const BAR_HEIGHT = 60;

/** White bar with Home · Shifts · [+] · Earnings · Profile. The centre button opens Log a shift. */
export function BottomTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const routes = state.routes.filter((r) => TAB_META[r.name]);
  const half = Math.ceil(routes.length / 2);

  const tab = (route: (typeof routes)[number]) => {
    const meta = TAB_META[route.name];
    const focused = state.routes[state.index]?.key === route.key;
    const color = focused ? t.colors.accent : t.colors.iconInactive;
    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={meta.label}
        testID={`tab-${route.name}`}
        onPress={() => !focused && navigateToTab(route.key)}
        style={{
          flex: 1,
          minHeight: 48,
          alignItems: "center",
          justifyContent: "center",
          gap: 3,
        }}
      >
        <Icon name={meta.icon} size={24} color={color} />
        <Text
          variant="tab"
          style={{
            color,
            fontFamily: focused ? t.fonts.semibold : t.fonts.medium,
          }}
        >
          {meta.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        height: BAR_HEIGHT + Math.max(insets.bottom, 12),
        paddingBottom: Math.max(insets.bottom, 12),
        paddingHorizontal: 8,
        backgroundColor: t.colors.card,
        borderTopWidth: 1,
        borderTopColor: t.colors.border,
      }}
    >
      {routes.slice(0, half).map(tab)}
      <View style={{ flex: 1, alignItems: "center" }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log a shift"
          testID="tab-add-shift"
          onPress={() => router.push("/shifts/new")}
          style={({ pressed }) => [
            {
              width: 56,
              height: 56,
              borderRadius: 28,
              marginTop: -24,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: pressed
                ? t.colors.accentSecondary
                : t.colors.accent,
              borderWidth: 4,
              borderColor: t.colors.card,
            },
            t.shadows.fab,
          ]}
        >
          <Icon
            name="add"
            size={26}
            color={t.colors.onAccent}
            strokeWidth={2.4}
          />
        </Pressable>
      </View>
      {routes.slice(half).map(tab)}
    </View>
  );
}
