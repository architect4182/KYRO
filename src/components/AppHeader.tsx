import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Bell, ScanLine } from "lucide-react-native";
import { Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COLORS, FONTS, SHADOWS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";
import { KyroLogo } from "./KyroLogo";

interface AppHeaderProps {
  greeting: string;
  initials: string;
  hasUnreadNotifications: boolean;
  showAvatar?: boolean;
  onPressNotifications: () => void;
  onPressAvatar: () => void;
}

export function AppHeader({
  greeting,
  initials,
  hasUnreadNotifications,
  showAvatar = true,
  onPressNotifications,
  onPressAvatar,
}: AppHeaderProps) {
  const insets = useSafeAreaInsets();
  const palette = useThemeColors();

  const content = (
    <View
      className="flex-row items-center justify-between px-4 pb-3"
      style={{ paddingTop: Math.max(insets.top, 12) + 4 }}
    >
      <View className="flex-col flex-1 min-w-0 gap-0.5">
        <KyroLogo size={26} showWordmark />
        <Text
          numberOfLines={1}
          style={{
            fontFamily: FONTS.bodyRegular,
            fontSize: 12,
            lineHeight: 16,
            letterSpacing: 0.1,
            color: palette.textMuted,
          }}
        >
          {greeting}
        </Text>
      </View>

      <View className="flex-row items-center gap-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Scanner"
          className="items-center justify-center rounded-full active:scale-95"
          style={[
            {
              width: 40,
              height: 40,
              backgroundColor: palette.glassBg,
              borderWidth: 1,
              borderColor: palette.glassBorder,
            },
            SHADOWS.glass,
          ]}
        >
          <ScanLine size={19} color={palette.text} strokeWidth={2} />
        </Pressable>

        <Pressable
          onPress={onPressNotifications}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          className="items-center justify-center rounded-full active:scale-95"
          style={[
            {
              width: 40,
              height: 40,
              backgroundColor: palette.glassBg,
              borderWidth: 1,
              borderColor: palette.glassBorder,
            },
            SHADOWS.glass,
          ]}
        >
          <Bell size={19} color={palette.text} strokeWidth={2} />
          {hasUnreadNotifications ? (
            <View
              accessibilityLabel="Unread notifications"
              style={{
                position: "absolute",
                top: 8,
                right: 9,
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: COLORS.softLavender,
                borderWidth: 1.5,
                borderColor: palette.isDark
                  ? COLORS.darkSurfaceContainer
                  : COLORS.lightSurfaceContainerLowest,
              }}
            />
          ) : null}
        </Pressable>

        {showAvatar ? (
          <Pressable
            onPress={onPressAvatar}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            className="active:scale-95"
            style={[
              {
                width: 40,
                height: 40,
                borderRadius: 20,
                overflow: "hidden",
                borderWidth: 1.5,
                borderColor: palette.glassBorder,
              },
              SHADOWS.glass,
            ]}
          >
            <LinearGradient
              colors={
                palette.isDark
                  ? ["#27272A", "#4A3D7C"]
                  : [COLORS.midnightNavy, COLORS.lightSecondary]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontFamily: FONTS.headlineBold,
                  fontSize: 13,
                  color: COLORS.onMidnight,
                  letterSpacing: 0.5,
                }}
              >
                {initials}
              </Text>
            </LinearGradient>
          </Pressable>
        ) : null}
      </View>
    </View>
  );

  if (Platform.OS === "ios") {
    return (
      <BlurView
        intensity={55}
        tint={palette.isDark ? "dark" : "light"}
        style={{
          borderBottomWidth: 1,
          borderBottomColor: palette.headerBorder,
          backgroundColor: palette.headerBg,
        }}
      >
        {content}
      </BlurView>
    );
  }

  return (
    <View
      style={{
        backgroundColor: palette.headerBg,
        borderBottomWidth: 1,
        borderBottomColor: palette.headerBorder,
      }}
    >
      {content}
    </View>
  );
}
