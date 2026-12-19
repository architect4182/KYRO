import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Plus, Snowflake } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { VirtualCardFace } from "../components";
import { ScreenShell } from "../components/ScreenShell";
import { COLORS, FONTS, SHADOWS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";
import { useWalletStore } from "../store/useWalletStore";
import type { CardsStackParamList } from "../types/wallet";

export function CardsScreen() {
  const palette = useThemeColors();
  const stackNavigation =
    useNavigation<NativeStackNavigationProp<CardsStackParamList>>();
  const cards = useWalletStore((s) => s.cards);
  const openNewCardModal = useWalletStore((s) => s.openNewCardModal);

  const anyFrozen = cards.some((card) => card.frozen);

  return (
    <ScreenShell>
      {/* Page Heading & New Card */}
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-row items-center gap-2">
          <Text
            style={{
              fontFamily: FONTS.headlineBold,
              fontSize: 20,
              lineHeight: 26,
              letterSpacing: -0.2,
              color: palette.text,
            }}
          >
            Cards
          </Text>
          {anyFrozen ? (
            <View
              className="flex-row items-center gap-1 rounded-full px-2.5 py-1"
              style={{ backgroundColor: COLORS.warningContainer }}
            >
              <Snowflake size={11} color={COLORS.onWarningContainer} strokeWidth={2.2} />
              <Text
                style={{
                  fontFamily: FONTS.bodySemiBold,
                  fontSize: 11,
                  lineHeight: 14,
                  color: COLORS.onWarningContainer,
                }}
              >
                Frozen
              </Text>
            </View>
          ) : null}
        </View>

        <Pressable
          onPress={openNewCardModal}
          accessibilityRole="button"
          accessibilityLabel="New Card"
          className="flex-row items-center gap-1 rounded-full px-3.5 py-2 active:scale-95"
          style={[
            {
              backgroundColor: palette.primaryBg,
            },
            SHADOWS.glass,
          ]}
        >
          <Plus
            size={15}
            color={palette.isDark ? palette.primaryFg : COLORS.softLavender}
            strokeWidth={2.5}
          />
          <Text
            style={{
              fontFamily: FONTS.bodySemiBold,
              fontSize: 12,
              color: palette.primaryFg,
            }}
          >
            New Card
          </Text>
        </Pressable>
      </View>

      {/* Cards List */}
      <View className="flex-col gap-4">
        <Text
          style={{
            fontFamily: FONTS.bodyRegular,
            fontSize: 12,
            lineHeight: 16,
            color: palette.textMuted,
          }}
        >
          Tap any card to manage limits, freeze, or controls
        </Text>

        {cards.map((card) => (
          <Pressable
            key={card.id}
            onPress={() =>
              stackNavigation.navigate("CardDetails", { cardId: card.id })
            }
            accessibilityRole="button"
            accessibilityLabel={`Manage ${card.displayName}`}
            className="active:scale-[0.99]"
            style={[
              {
                borderRadius: 16,
              },
              SHADOWS.card,
            ]}
          >
            <VirtualCardFace
              card={card}
              showBrandBadge={false}
              borderRadius={16}
              previewOnly
            />
            {card.frozen ? (
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  borderRadius: 16,
                  backgroundColor: "rgba(11, 17, 32, 0.72)",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                }}
              >
                <Snowflake size={24} color={COLORS.softLavender} strokeWidth={2} />
                <Text
                  style={{
                    fontFamily: FONTS.headlineBold,
                    fontSize: 14,
                    color: COLORS.onMidnight,
                  }}
                >
                  Frozen
                </Text>
              </View>
            ) : null}
          </Pressable>
        ))}
      </View>
    </ScreenShell>
  );
}
