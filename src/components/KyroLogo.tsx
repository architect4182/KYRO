import { Image, Text, View } from "react-native";

import { FONTS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";

interface KyroLogoProps {
  size?: number;
  showWordmark?: boolean;
}

export function KyroLogo({ size = 34, showWordmark = false }: KyroLogoProps) {
  const palette = useThemeColors();
  const emblemSource = palette.isDark
    ? require("../../assets/kyro-emblem-white.png")
    : require("../../assets/kyro-emblem-black.png");

  if (showWordmark) {
    return (
      <View className="flex-row items-center gap-2.5" accessibilityLabel="KYRO">
        <Image
          source={emblemSource}
          style={{ width: size, height: size }}
          resizeMode="contain"
        />
        <Text
          style={{
            fontFamily: FONTS.headlineBold,
            fontSize: Math.round(size * 0.62),
            lineHeight: Math.round(size * 0.72),
            letterSpacing: 3.6,
            color: palette.isDark ? "#FFFFFF" : "#000000",
          }}
        >
          KYRO
        </Text>
      </View>
    );
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.28),
        overflow: "hidden",
        backgroundColor: "#000000",
      }}
    >
      <Image
        source={require("../../assets/icon.png")}
        style={{ width: size, height: size }}
        resizeMode="cover"
        accessibilityLabel="KYRO logo"
      />
    </View>
  );
}
