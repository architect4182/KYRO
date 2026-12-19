import { useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { LinearGradient } from "expo-linear-gradient";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COLORS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";
import { useWalletStore } from "../store/useWalletStore";
import type { RootTabParamList } from "../types/wallet";
import { AppHeader } from "./AppHeader";

interface ScreenShellProps {
  children: ReactNode;
  showAvatar?: boolean;
  onRefresh?: () => Promise<void> | void;
}

export function ScreenShell({
  children,
  showAvatar = true,
  onRefresh,
}: ScreenShellProps) {
  const insets = useSafeAreaInsets();
  const palette = useThemeColors();
  const navigation = useNavigation<BottomTabNavigationProp<RootTabParamList>>();
  const user = useWalletStore((s) => s.user);
  const notifications = useWalletStore((s) => s.notifications);
  const openModal = useWalletStore((s) => s.openModal);

  const [refreshing, setRefreshing] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleRefresh = useCallback(async () => {
    if (!onRefresh || refreshing) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      if (mountedRef.current) {
        setRefreshing(false);
      }
    }
  }, [onRefresh, refreshing]);

  const hasUnread = notifications.some((n) => !n.read);

  return (
    <LinearGradient
      colors={palette.bgGradient}
      locations={[0, 0.35, 1]}
      style={{ flex: 1, backgroundColor: palette.surface }}
    >
      <AppHeader
        greeting={user.greeting}
        initials={user.initials}
        hasUnreadNotifications={hasUnread}
        showAvatar={showAvatar}
        onPressNotifications={() => openModal("notifications")}
        onPressAvatar={() => navigation.navigate("Profile")}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        alwaysBounceVertical={Boolean(onRefresh)}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={palette.accent}
              colors={[palette.accent]}
              progressBackgroundColor={
                palette.isDark
                  ? COLORS.darkSurfaceContainerHigh
                  : COLORS.lightSurfaceBright
              }
            />
          ) : undefined
        }
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 18,
          paddingBottom: Math.max(insets.bottom, 12) + 96,
          gap: 20,
          alignSelf: "center",
          width: "100%",
          maxWidth: 460,
        }}
      >
        <View className="flex-col gap-5">{children}</View>
      </ScrollView>
    </LinearGradient>
  );
}
