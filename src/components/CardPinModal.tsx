import { X } from "lucide-react-native";
import { Modal, Pressable, Text, View } from "react-native";

import { FONTS, SHADOWS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";

interface CardPinModalProps {
  visible: boolean;
  pin: string;
  onClose: () => void;
}

export function CardPinModal({ visible, pin, onClose }: CardPinModalProps) {
  const palette = useThemeColors();
  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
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
                Card PIN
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
                Keep your 4-digit ATM & contactless PIN private.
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

          {/* Mono PIN Display */}
          <View
            className="items-center justify-center rounded-xl p-5 mb-5"
            style={{ backgroundColor: palette.iconBoxBg }}
          >
            <Text
              style={{
                fontFamily: FONTS.monoMedium,
                fontSize: 24,
                lineHeight: 30,
                letterSpacing: 4,
                color: palette.text,
                fontVariant: ["tabular-nums"],
              }}
            >
              {pin}
            </Text>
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
