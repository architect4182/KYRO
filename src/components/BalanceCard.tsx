import {
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  TrendingUp,
} from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { COLORS, FONTS, SHADOWS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";
import { formatINR } from "../utils/format";

interface BalanceCardProps {
  balance: number;
  balanceVisible: boolean;
  growthPercent: number;
  income: number;
  spent: number;
  onToggleVisibility: () => void;
}

export function BalanceCard({
  balance,
  balanceVisible,
  growthPercent,
  income,
  spent,
  onToggleVisibility,
}: BalanceCardProps) {
  const palette = useThemeColors();

  return (
    <View className="flex-col gap-3">
      {/* Top Pills Row */}
      <View className="flex-row items-center justify-between gap-2">
        <View
          className="flex-row items-center gap-1.5 rounded-full px-3 py-1.5"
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
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: COLORS.softLavender,
            }}
          />
          <Text
            style={{
              fontFamily: FONTS.bodyMedium,
              fontSize: 12,
              lineHeight: 14,
              color: palette.text,
            }}
          >
            INR Wallet · Primary
          </Text>
        </View>

        <View
          className="flex-row items-center gap-1 rounded-full px-2.5 py-1.5"
          style={{ backgroundColor: COLORS.successContainer }}
        >
          <TrendingUp size={12} color={COLORS.onSuccessContainer} strokeWidth={2.4} />
          <Text
            style={{
              fontFamily: FONTS.bodyMedium,
              fontSize: 12,
              lineHeight: 14,
              color: COLORS.onSuccessContainer,
              fontVariant: ["tabular-nums"],
            }}
          >
            +{growthPercent.toFixed(1)}% this month
          </Text>
        </View>
      </View>

      {/* Open Hero Balance Row */}
      <View className="flex-row items-center justify-between gap-3 px-1">
        <View className="flex-col flex-1 min-w-0 gap-0.5">
          <Text
            style={{
              fontFamily: FONTS.bodySemiBold,
              fontSize: 12,
              lineHeight: 16,
              letterSpacing: 0.2,
              color: palette.textMuted,
            }}
          >
            Available balance
          </Text>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={{
              fontFamily: FONTS.headlineBold,
              fontSize: 36,
              lineHeight: 42,
              letterSpacing: -0.75,
              color: palette.text,
              fontVariant: ["tabular-nums"],
            }}
          >
            {balanceVisible ? formatINR(balance, true) : "₹••,•••.••"}
          </Text>
        </View>

        <Pressable
          onPress={onToggleVisibility}
          accessibilityRole="button"
          accessibilityLabel={balanceVisible ? "Hide balance" : "Show balance"}
          accessibilityState={{ selected: !balanceVisible }}
          className="items-center justify-center rounded-full active:scale-95 shrink-0"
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
          {balanceVisible ? (
            <Eye size={18} color={palette.text} strokeWidth={2} />
          ) : (
            <EyeOff size={18} color={palette.text} strokeWidth={2} />
          )}
        </Pressable>
      </View>

      {/* 2-Column Income / Spent Mini Cards */}
      <View className="flex-row gap-3">
        <View
          className="flex-1 flex-row items-center justify-between gap-2 rounded-3xl px-4 py-3"
          style={[
            {
              backgroundColor: palette.glassBg,
              borderWidth: 1,
              borderColor: palette.glassBorder,
            },
            SHADOWS.glass,
          ]}
        >
          <View className="flex-col min-w-0 flex-1">
            <Text
              style={{
                fontFamily: FONTS.bodyMedium,
                fontSize: 12,
                lineHeight: 14,
                color: palette.textMuted,
              }}
            >
              Income
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{
                fontFamily: FONTS.bodySemiBold,
                fontSize: 15,
                lineHeight: 20,
                color: palette.positiveText,
                fontVariant: ["tabular-nums"],
              }}
            >
              {balanceVisible ? `+${formatINR(income)}` : "+₹••,•••"}
            </Text>
          </View>
          <View
            className="items-center justify-center rounded-full shrink-0"
            style={{
              width: 32,
              height: 32,
              backgroundColor: COLORS.successContainer,
            }}
          >
            <ArrowDownLeft size={14} color={COLORS.onSuccessContainer} strokeWidth={2.4} />
          </View>
        </View>

        <View
          className="flex-1 flex-row items-center justify-between gap-2 rounded-3xl px-4 py-3"
          style={[
            {
              backgroundColor: palette.glassBg,
              borderWidth: 1,
              borderColor: palette.glassBorder,
            },
            SHADOWS.glass,
          ]}
        >
          <View className="flex-col min-w-0 flex-1">
            <Text
              style={{
                fontFamily: FONTS.bodyMedium,
                fontSize: 12,
                lineHeight: 14,
                color: palette.textMuted,
              }}
            >
              Spent
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{
                fontFamily: FONTS.bodySemiBold,
                fontSize: 15,
                lineHeight: 20,
                color: palette.text,
                fontVariant: ["tabular-nums"],
              }}
            >
              {balanceVisible ? formatINR(spent) : "₹••,•••"}
            </Text>
          </View>
          <View
            className="items-center justify-center rounded-full shrink-0"
            style={{
              width: 32,
              height: 32,
              backgroundColor: palette.iconBoxAccentBg,
            }}
          >
            <ArrowUpRight size={14} color={palette.iconBoxAccentFg} strokeWidth={2.4} />
          </View>
        </View>
      </View>
    </View>
  );
}
