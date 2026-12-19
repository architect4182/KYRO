import { View } from "react-native";

import { SHADOWS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";
import type { Transaction } from "../types/wallet";
import { TransactionRow } from "./TransactionRow";

interface TransactionListProps {
  transactions: Transaction[];
  limit?: number;
  showPaymentMethod?: boolean;
  showMinusSign?: boolean;
  onPressItem?: (transaction: Transaction) => void;
}

export function TransactionList({
  transactions,
  limit,
  showPaymentMethod = false,
  showMinusSign = false,
  onPressItem,
}: TransactionListProps) {
  const palette = useThemeColors();
  const items = limit ? transactions.slice(0, limit) : transactions;

  return (
    <View
      className="rounded-2xl overflow-hidden"
      style={[
        {
          backgroundColor: palette.glassBg,
          borderWidth: 1,
          borderColor: palette.glassBorder,
        },
        SHADOWS.glass,
      ]}
    >
      {items.map((tx, index) => (
        <TransactionRow
          key={tx.id}
          transaction={tx}
          showDivider={index < items.length - 1}
          showPaymentMethod={showPaymentMethod}
          showMinusSign={showMinusSign}
          onPress={onPressItem}
        />
      ))}
    </View>
  );
}
