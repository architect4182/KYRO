import { Check, QrCode, X } from "lucide-react-native";
import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";

import { COLORS, FONTS, SHADOWS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";
import type { ActionModalType, UserProfile, WalletNotification } from "../types/wallet";

interface ActionModalProps {
  visibleModal: ActionModalType | null;
  user: UserProfile;
  notifications: WalletNotification[];
  onClose: () => void;
  onConfirmSend: (recipient: string, amount: number) => void;
  onConfirmAddMoney: (amount: number) => void;
  onMarkNotificationsRead: () => void;
}

const MODAL_META: Record<
  ActionModalType,
  { title: string; subtitle: string; confirmLabel: string }
> = {
  send: {
    title: "Send Money",
    subtitle: "Instant zero-fee transfer via KYRO.",
    confirmLabel: "Send ₹1,500",
  },
  receive: {
    title: "Receive Money",
    subtitle: "Share your KYRO UPI ID to get paid instantly.",
    confirmLabel: "Copy UPI ID",
  },
  "add-money": {
    title: "Add Money",
    subtitle: "Top up your KYRO wallet from a linked bank.",
    confirmLabel: "Add ₹5,000",
  },
  more: {
    title: "More Actions",
    subtitle: "Explore additional KYRO wallet tools.",
    confirmLabel: "Done",
  },
  notifications: {
    title: "Notifications",
    subtitle: "Recent wallet alerts and security updates.",
    confirmLabel: "Mark Read",
  },
};

export function ActionModal({
  visibleModal,
  user,
  notifications,
  onClose,
  onConfirmSend,
  onConfirmAddMoney,
  onMarkNotificationsRead,
}: ActionModalProps) {
  const palette = useThemeColors();
  const [copied, setCopied] = useState(false);

  if (!visibleModal) return null;

  const meta = MODAL_META[visibleModal];

  const handleConfirm = () => {
    if (visibleModal === "send") {
      onConfirmSend("Aarav Mehta", 1500);
      return;
    }
    if (visibleModal === "add-money") {
      onConfirmAddMoney(5000);
      return;
    }
    if (visibleModal === "notifications") {
      onMarkNotificationsRead();
      return;
    }
    if (visibleModal === "receive") {
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        onClose();
      }, 650);
      return;
    }
    onClose();
  };

  return (
    <Modal
      visible={Boolean(visibleModal)}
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
          accessibilityLabel="Dismiss dialog"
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
                {meta.title}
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
                {meta.subtitle}
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close dialog"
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

          {/* Dynamic Body */}
          <View className="mb-5 gap-2.5">
            {visibleModal === "send" ? (
              <>
                <View
                  className="rounded-xl p-3 gap-0.5"
                  style={{ backgroundColor: palette.iconBoxBg }}
                >
                  <Text
                    style={{
                      fontFamily: FONTS.bodyMedium,
                      fontSize: 12,
                      color: palette.textMuted,
                    }}
                  >
                    Recipient
                  </Text>
                  <Text
                    style={{
                      fontFamily: FONTS.bodySemiBold,
                      fontSize: 15,
                      color: palette.text,
                    }}
                  >
                    Aarav Mehta · @aarav.kyro
                  </Text>
                </View>
                <View
                  className="flex-row items-center justify-between rounded-xl p-3"
                  style={{ backgroundColor: palette.iconBoxBg }}
                >
                  <Text
                    style={{
                      fontFamily: FONTS.bodyMedium,
                      fontSize: 12,
                      color: palette.textMuted,
                    }}
                  >
                    Amount
                  </Text>
                  <Text
                    style={{
                      fontFamily: FONTS.headlineBold,
                      fontSize: 20,
                      color: palette.text,
                      fontVariant: ["tabular-nums"],
                    }}
                  >
                    ₹1,500.00
                  </Text>
                </View>
              </>
            ) : null}

            {visibleModal === "receive" ? (
              <View
                className="items-center rounded-2xl p-5 gap-2"
                style={{
                  backgroundColor: palette.isDark
                    ? COLORS.darkSurfaceContainerHigh
                    : COLORS.midnightNavy,
                }}
              >
                <QrCode size={68} color={COLORS.softLavender} strokeWidth={1.6} />
                <Text
                  style={{
                    fontFamily: FONTS.monoMedium,
                    fontSize: 13,
                    letterSpacing: 0.4,
                    color: COLORS.onMidnight,
                  }}
                >
                  {user.upiId}
                </Text>
              </View>
            ) : null}

            {visibleModal === "add-money" ? (
              <View
                className="flex-row items-center justify-between rounded-xl p-3.5"
                style={{ backgroundColor: palette.iconBoxBg }}
              >
                <Text
                  style={{
                    fontFamily: FONTS.bodyRegular,
                    fontSize: 14,
                    color: palette.text,
                  }}
                >
                  {user.linkedBank}
                </Text>
                <Text
                  style={{
                    fontFamily: FONTS.headlineBold,
                    fontSize: 17,
                    color: palette.text,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  ₹5,000.00
                </Text>
              </View>
            ) : null}

            {visibleModal === "more" ? (
              <>
                {[
                  "Split a bill with friends",
                  "Schedule recurring transfer",
                  "Download monthly statement",
                ].map((item) => (
                  <View
                    key={item}
                    className="rounded-xl p-3"
                    style={{ backgroundColor: palette.iconBoxBg }}
                  >
                    <Text
                      style={{
                        fontFamily: FONTS.bodyRegular,
                        fontSize: 14,
                        color: palette.text,
                      }}
                    >
                      {item}
                    </Text>
                  </View>
                ))}
              </>
            ) : null}

            {visibleModal === "notifications" ? (
              <>
                {notifications.map((item) => (
                  <View
                    key={item.id}
                    className="rounded-xl p-3 gap-0.5"
                    style={{ backgroundColor: palette.iconBoxBg }}
                  >
                    <View className="flex-row items-center justify-between gap-2">
                      <Text
                        style={{
                          fontFamily: FONTS.bodySemiBold,
                          fontSize: 15,
                          color: palette.text,
                        }}
                      >
                        {item.title}
                      </Text>
                      {!item.read ? (
                        <View
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: 4,
                            backgroundColor: palette.accent,
                          }}
                        />
                      ) : null}
                    </View>
                    <Text
                      style={{
                        fontFamily: FONTS.bodyRegular,
                        fontSize: 12,
                        lineHeight: 16,
                        color: palette.textMuted,
                      }}
                    >
                      {item.message}
                    </Text>
                  </View>
                ))}
              </>
            ) : null}
          </View>

          {/* Footer */}
          <View className="flex-row items-center justify-end gap-2">
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              className="rounded-full px-4 py-2.5 active:scale-95"
              style={{ backgroundColor: palette.iconBoxBg }}
            >
              <Text
                style={{
                  fontFamily: FONTS.bodySemiBold,
                  fontSize: 14,
                  color: palette.text,
                }}
              >
                Close
              </Text>
            </Pressable>

            <Pressable
              onPress={handleConfirm}
              accessibilityRole="button"
              className="flex-row items-center gap-1.5 rounded-full px-4 py-2.5 active:scale-95"
              style={{ backgroundColor: palette.primaryBg }}
            >
              {copied ? (
                <Check size={15} color={palette.primaryFg} strokeWidth={2.5} />
              ) : null}
              <Text
                style={{
                  fontFamily: FONTS.bodySemiBold,
                  fontSize: 14,
                  color: palette.primaryFg,
                }}
              >
                {copied ? "Copied!" : meta.confirmLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
