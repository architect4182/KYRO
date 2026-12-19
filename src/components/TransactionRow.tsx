import {
  ArrowUpRight,
  Car,
  Coffee,
  Croissant,
  Film,
  Landmark,
  PlusCircle,
  ShoppingBag,
  Smartphone,
  Zap,
} from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { COLORS, FONTS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";
import type { Transaction, TransactionIconKey } from "../types/wallet";
import { formatTransactionAmount } from "../utils/format";

interface TransactionRowProps {
  transaction: Transaction;
  showDivider?: boolean;
  showPaymentMethod?: boolean;
  showMinusSign?: boolean;
  onPress?: (transaction: Transaction) => void;
}

const ICON_MAP: Record<TransactionIconKey, typeof ShoppingBag> = {
  "shopping-bag": ShoppingBag,
  coffee: Coffee,
  landmark: Landmark,
  film: Film,
  "arrow-up-right": ArrowUpRight,
  "plus-circle": PlusCircle,
  car: Car,
  zap: Zap,
  smartphone: Smartphone,
  croissant: Croissant,
};

export function TransactionRow({
  transaction,
  showDivider = false,
  showPaymentMethod = false,
  showMinusSign = false,
  onPress,
}: TransactionRowProps) {
  const palette = useThemeColors();
  const Icon = ICON_MAP[transaction.icon] ?? ShoppingBag;
  const iconBg = transaction.incoming
    ? palette.isDark
      ? "rgba(209, 250, 229, 0.18)"
      : COLORS.successContainer
    : palette.iconBoxBg;
  const iconColor = transaction.incoming
    ? palette.positiveText
    : palette.text;
  const amountColor = transaction.incoming
    ? palette.positiveText
    : palette.text;

  const subtitle = showPaymentMethod
    ? `${transaction.category} · ${transaction.timeLabel} · ${transaction.paymentMethodShort}`
    : `${transaction.category} · ${transaction.timestamp}`;

  const dividerStyle = showDivider
    ? {
        borderBottomWidth: 1,
        borderBottomColor: palette.divider,
      }
    : undefined;

  const inner = (
    <>
      <View className="flex-row items-center gap-3 flex-1 min-w-0">
        <View
          className="items-center justify-center rounded-xl shrink-0"
          style={{
            width: 40,
            height: 40,
            backgroundColor: iconBg,
          }}
        >
          <Icon size={18} color={iconColor} strokeWidth={2} />
        </View>
        <View className="flex-col flex-1 min-w-0">
          <Text
            numberOfLines={1}
            style={{
              fontFamily: FONTS.bodySemiBold,
              fontSize: 15,
              lineHeight: 20,
              color: palette.text,
            }}
          >
            {transaction.merchant}
          </Text>
          <Text
            numberOfLines={1}
            style={{
              fontFamily: FONTS.bodyRegular,
              fontSize: 12,
              lineHeight: 16,
              color: palette.textMuted,
            }}
          >
            {subtitle}
          </Text>
        </View>
      </View>

      <Text
        style={{
          fontFamily: FONTS.bodySemiBold,
          fontSize: showPaymentMethod ? 15 : 14,
          lineHeight: showPaymentMethod ? 20 : 18,
          color: amountColor,
          fontVariant: ["tabular-nums"],
        }}
      >
        {formatTransactionAmount(
          transaction.amount,
          transaction.incoming,
          showMinusSign,
        )}
      </Text>
    </>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={() => onPress(transaction)}
        accessibilityRole="button"
        accessibilityLabel={`${transaction.merchant} ${formatTransactionAmount(
          transaction.amount,
          transaction.incoming,
          showMinusSign,
        )}`}
        className="flex-row items-center justify-between gap-3 px-4 py-3"
        style={({ pressed }) => [
          dividerStyle,
          pressed ? { backgroundColor: palette.rowHover } : undefined,
        ]}
      >
        {inner}
      </Pressable>
    );
  }

  return (
    <View
      className="flex-row items-center justify-between gap-3 px-4 py-3"
      style={dividerStyle}
    >
      {inner}
    </View>
  );
}
