import { X } from "lucide-react-native";
import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";

import { FONTS, SHADOWS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";
import type { VirtualCardPreset } from "../store/useWalletStore";

interface NewCardModalProps {
  visible: boolean;
  onClose: () => void;
  onIssueCard: (preset: VirtualCardPreset) => void;
}

const PRESETS: {
  id: VirtualCardPreset;
  title: string;
  badge: string;
  highlighted: boolean;
}[] = [
  {
    id: "disposable",
    title: "Single-Use Disposable",
    badge: "Instant",
    highlighted: true,
  },
  {
    id: "travel",
    title: "Travel Multi-Currency",
    badge: "Zero FX",
    highlighted: false,
  },
];

export function NewCardModal({ visible, onClose, onIssueCard }: NewCardModalProps) {
  const palette = useThemeColors();
  const [selected, setSelected] = useState<VirtualCardPreset>("disposable");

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
                Create Virtual Card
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
                Issue an instant single-use or multi-currency card.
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

          {/* Selectable Options */}
          <View className="mb-5 gap-2.5">
            {PRESETS.map((preset) => {
              const isSelected = selected === preset.id;
              return (
                <Pressable
                  key={preset.id}
                  onPress={() => setSelected(preset.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  className="flex-row items-center justify-between rounded-md px-3.5 py-3.5 active:scale-[0.99]"
                  style={{
                    backgroundColor: palette.iconBoxBg,
                    borderWidth: 1.5,
                    borderColor: isSelected ? palette.accent : "transparent",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: FONTS.bodySemiBold,
                      fontSize: 15,
                      color: palette.text,
                    }}
                  >
                    {preset.title}
                  </Text>
                  {preset.highlighted ? (
                    <View
                      className="rounded-full px-2.5 py-1"
                      style={{ backgroundColor: palette.activePillBg }}
                    >
                      <Text
                        style={{
                          fontFamily: FONTS.bodyMedium,
                          fontSize: 11,
                          color: palette.activePillFg,
                        }}
                      >
                        {preset.badge}
                      </Text>
                    </View>
                  ) : (
                    <Text
                      style={{
                        fontFamily: FONTS.bodyMedium,
                        fontSize: 12,
                        color: palette.textMuted,
                      }}
                    >
                      {preset.badge}
                    </Text>
                  )}
                </Pressable>
              );
            })}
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
              onPress={() => onIssueCard(selected)}
              accessibilityRole="button"
              className="rounded-full px-4 py-2.5 active:scale-95"
              style={{ backgroundColor: palette.primaryBg }}
            >
              <Text
                style={{
                  fontFamily: FONTS.bodySemiBold,
                  fontSize: 14,
                  color: palette.primaryFg,
                }}
              >
                Issue Card
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
