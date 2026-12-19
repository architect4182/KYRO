import { ArrowDown, ArrowUp, LayoutGrid, Plus } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { FONTS, SHADOWS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";
import type { ActionModalType } from "../types/wallet";

interface QuickActionsProps {
  onSelectAction: (action: ActionModalType) => void;
}

export function QuickActions({ onSelectAction }: QuickActionsProps) {
  const palette = useThemeColors();

  const actions: {
    key: ActionModalType;
    label: string;
    bgColor: string;
    iconColor: string;
    Icon: typeof ArrowUp;
  }[] = [
    {
      key: "send",
      label: "Send",
      bgColor: palette.iconBoxAccentBg,
      iconColor: palette.iconBoxAccentFg,
      Icon: ArrowUp,
    },
    {
      key: "receive",
      label: "Receive",
      bgColor: palette.iconBoxAccentBg,
      iconColor: palette.iconBoxAccentFg,
      Icon: ArrowDown,
    },
    {
      key: "add-money",
      label: "Add Money",
      bgColor: palette.primaryBg,
      iconColor: palette.primaryFg,
      Icon: Plus,
    },
    {
      key: "more",
      label: "More",
      bgColor: palette.iconBoxBg,
      iconColor: palette.text,
      Icon: LayoutGrid,
    },
  ];

  return (
    <View className="flex-row gap-2">
      {actions.map(({ key, label, bgColor, iconColor, Icon }) => (
        <Pressable
          key={key}
          onPress={() => onSelectAction(key)}
          accessibilityRole="button"
          accessibilityLabel={label}
          className="flex-1 items-center gap-2 rounded-2xl py-3 px-1 active:scale-95"
          style={[
            {
              backgroundColor: palette.glassBg,
              borderWidth: 1,
              borderColor: palette.glassBorder,
            },
            SHADOWS.glass,
          ]}
        >
          <View
            className="items-center justify-center rounded-full"
            style={{
              width: 40,
              height: 40,
              backgroundColor: bgColor,
            }}
          >
            <Icon size={19} color={iconColor} strokeWidth={2.2} />
          </View>
          <Text
            numberOfLines={1}
            style={{
              fontFamily: FONTS.bodySemiBold,
              fontSize: 12,
              lineHeight: 16,
              color: palette.text,
            }}
          >
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
