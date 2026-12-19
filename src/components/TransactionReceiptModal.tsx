import { X } from "lucide-react-native";
import { Modal, Pressable, Text, View } from "react-native";

import { COLORS, FONTS, SHADOWS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";
import type { Transaction } from "../types/wallet";
import { formatTransactionAmount } from "../utils/format";

interface TransactionReceiptModalProps {
  transaction: Transaction | null;
  onClose: () => void;
}

export function TransactionReceiptModal({
  transaction,
  onClose,
}: TransactionReceiptModalProps) {
  const palette = useThemeColors();
  if (!transaction) return null;

  const amountText = formatTransactionAmount(
    transaction.amount,
    transaction.incoming,
    true,
  );

  return (
    <Modal
      visible={Boolean(transaction)}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View
        className="flex-1 items-center justify-center px-4"
        style={{ backgroundColor: palette.modalBackdrop }}
      >
        <Pressable
          onPress={onClose}
          accessibilityLabel="Dismiss receipt"
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
        />

        <View
          className="w-full rounded-3xl p-5"
          style={[
            {
              maxWidth: 380,
              backgroundColor: palette.modalBg,
              borderWidth: 1,
              borderColor: palette.glassBorder,
            },
            SHADOWS.dock,
          ]}
        >
          {/* Header */}
          <View className="flex-row items-start justify-between gap-3 mb-4">
            <View className="flex-1 min-w-0">
              <Text
                style={{
                  fontFamily: FONTS.headlineBold,
                  fontSize: 17,
                  lineHeight: 22,
                  color: palette.text,
                }}
              >
                {transaction.merchant}
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.bodyRegular,
                  fontSize: 12,
                  lineHeight: 16,
                  color: palette.textMuted,
                  marginTop: 2,
                }}
              >
                {transaction.category} · {transaction.timestamp}
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close receipt"
              className="items-center justify-center rounded-full active:scale-95"
              style={{
                width: 32,
                height: 32,
                backgroundColor: palette.iconBoxBg,
              }}
            >
              <X size={16} color={palette.textMuted} strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* Receipt Rows */}
          <View className="mb-5 gap-2">
            <View
              className="flex-row items-center justify-between rounded-xl p-3.5"
              style={{ backgroundColor: palette.iconBoxBg }}
            >
              <Text
                style={{
                  fontFamily: FONTS.bodySemiBold,
                  fontSize: 12,
                  color: palette.textMuted,
                }}
              >
                Amount
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.headlineBold,
                  fontSize: 17,
                  color: transaction.incoming ? palette.positiveText : palette.text,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {amountText}
              </Text>
            </View>

            <View
              className="flex-row items-center justify-between gap-3 rounded-xl p-3.5"
              style={{ backgroundColor: palette.iconBoxBg }}
            >
              <Text
                style={{
                  fontFamily: FONTS.bodySemiBold,
                  fontSize: 12,
                  color: palette.textMuted,
                }}
              >
                Payment Method
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONTS.bodyRegular,
                  fontSize: 14,
                  color: palette.text,
                  flexShrink: 1,
                  textAlign: "right",
                }}
              >
                {transaction.paymentMethodFull}
              </Text>
            </View>

            <View
              className="flex-row items-center justify-between rounded-xl p-3.5"
              style={{ backgroundColor: palette.iconBoxBg }}
            >
              <Text
                style={{
                  fontFamily: FONTS.bodySemiBold,
                  fontSize: 12,
                  color: palette.textMuted,
                }}
              >
                Status
              </Text>
              <View
                className="rounded-full px-2.5 py-1"
                style={{
                  backgroundColor:
                    transaction.status === "Completed"
                      ? palette.isDark
                        ? "rgba(209, 250, 229, 0.18)"
                        : COLORS.successContainer
                      : COLORS.warningContainer,
                }}
              >
                <Text
                  style={{
                    fontFamily: FONTS.bodyMedium,
                    fontSize: 11,
                    color:
                      transaction.status === "Completed"
                        ? palette.positiveText
                        : COLORS.onWarningContainer,
                  }}
                >
                  {transaction.status}
                </Text>
              </View>
            </View>
          </View>

          {/* Footer */}
          <View className="flex-row justify-end">
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              className="rounded-full px-5 py-2.5 active:scale-95"
              style={{ backgroundColor: palette.primaryBg }}
            >
              <Text
                style={{
                  fontFamily: FONTS.bodySemiBold,
                  fontSize: 14,
                  color: palette.primaryFg,
                }}
              >
                Done
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
