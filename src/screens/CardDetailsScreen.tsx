import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowLeft,
  Banknote,
  Check,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Globe,
  Hash,
  ShoppingCart,
  SmartphoneNfc,
  Snowflake,
  Trash2,
} from "lucide-react-native";
import { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CardPinModal, ToggleSwitch, VirtualCardFace } from "../components";
import { COLORS, FONTS, SHADOWS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";
import { useWalletStore } from "../store/useWalletStore";
import type { CardControlKey, CardsStackParamList } from "../types/wallet";
import { formatCompactINR, formatINR } from "../utils/format";

type CardDetailsScreenProps = NativeStackScreenProps<
  CardsStackParamList,
  "CardDetails"
>;

interface ControlRowConfig {
  key: CardControlKey;
  title: string;
  subtitle: string;
  accent: boolean;
  Icon: typeof Globe;
}

const CONTROL_ROWS: ControlRowConfig[] = [
  {
    key: "intl",
    title: "International payments",
    subtitle: "Zero FX markup enabled",
    accent: true,
    Icon: Globe,
  },
  {
    key: "nfc",
    title: "Tap to Pay",
    subtitle: "Apple Wallet & NFC ready",
    accent: true,
    Icon: SmartphoneNfc,
  },
  {
    key: "online",
    title: "Online & Subscriptions",
    subtitle: "Recurring merchants & e-commerce",
    accent: false,
    Icon: ShoppingCart,
  },
  {
    key: "atm",
    title: "ATM Withdrawals",
    subtitle: "Cash access up to ₹25,000/day",
    accent: false,
    Icon: Banknote,
  },
];

export function CardDetailsScreen({ route, navigation }: CardDetailsScreenProps) {
  const { cardId } = route.params;
  const insets = useSafeAreaInsets();
  const palette = useThemeColors();
  const [copied, setCopied] = useState(false);
  const [pinVisible, setPinVisible] = useState(false);

  const card = useWalletStore((s) => s.cards.find((c) => c.id === cardId));
  const toggleFreezeCard = useWalletStore((s) => s.toggleFreezeCard);
  const toggleCardDetails = useWalletStore((s) => s.toggleCardDetails);
  const toggleCardControl = useWalletStore((s) => s.toggleCardControl);
  const deleteCard = useWalletStore((s) => s.deleteCard);

  if (!card) return null;

  const handleDeleteCard = () => {
    Alert.alert(
      "Delete Card",
      `Remove ${card.displayName} (•••• ${card.subtitleDigits}) from your wallet?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteCard(card.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  const errorFg = palette.isDark ? "#FFB4AB" : "#BA1A1A";
  const errorIconBg = palette.isDark ? "rgba(147, 0, 10, 0.34)" : "#FFDAD6";

  const spentPercent = Math.min(
    100,
    Math.round((card.monthlySpent / Math.max(card.monthlyLimit, 1)) * 100),
  );
  const kindLabel = card.kind === "virtual" ? "Virtual Card" : "Physical Card";

  const handleCopyNumber = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const headerInner = (
    <View
      className="flex-row items-center justify-between gap-3 px-4 pb-3"
      style={{ paddingTop: Math.max(insets.top, 12) + 4 }}
    >
      <View className="flex-row items-center gap-3 flex-1 min-w-0">
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Back to all cards"
          className="items-center justify-center rounded-full active:scale-95"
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
          <ArrowLeft size={19} color={palette.text} strokeWidth={2.2} />
        </Pressable>

        <View className="flex-col flex-1 min-w-0">
          <Text
            numberOfLines={1}
            style={{
              fontFamily: FONTS.headlineBold,
              fontSize: 17,
              lineHeight: 22,
              letterSpacing: -0.1,
              color: palette.text,
            }}
          >
            {card.displayName}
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
            {kindLabel} · •••• {card.subtitleDigits}
          </Text>
        </View>
      </View>

      {card.frozen ? (
        <View
          accessibilityRole="text"
          className="flex-row items-center gap-1 rounded-full px-2.5 py-1"
          style={{ backgroundColor: COLORS.warningContainer }}
        >
          <Snowflake size={12} color={COLORS.onWarningContainer} strokeWidth={2.2} />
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
  );

  return (
    <LinearGradient
      colors={palette.bgGradient}
      locations={[0, 0.35, 1]}
      style={{ flex: 1, backgroundColor: palette.surface }}
    >
      {/* Contextual Detail Header */}
      {Platform.OS === "ios" ? (
        <BlurView
          intensity={55}
          tint={palette.isDark ? "dark" : "light"}
          style={{
            borderBottomWidth: 1,
            borderBottomColor: palette.headerBorder,
            backgroundColor: palette.headerBg,
          }}
        >
          {headerInner}
        </BlurView>
      ) : (
        <View
          style={{
            backgroundColor: palette.headerBg,
            borderBottomWidth: 1,
            borderBottomColor: palette.headerBorder,
          }}
        >
          {headerInner}
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 18,
          paddingBottom: Math.max(insets.bottom, 12) + 96,
          gap: 20,
          alignSelf: "center",
          width: "100%",
          maxWidth: 460,
        }}
      >
        {/* Selected Card Hero */}
        <View className="flex-col gap-4">
          <View style={SHADOWS.card}>
            <VirtualCardFace
              card={card}
              showBrandBadge={false}
              borderRadius={24}
              showKindInTier
            />
            {card.frozen ? (
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  borderRadius: 24,
                  backgroundColor: "rgba(11, 17, 32, 0.82)",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  paddingHorizontal: 20,
                }}
              >
                <Snowflake size={28} color={COLORS.softLavender} strokeWidth={2} />
                <Text
                  style={{
                    fontFamily: FONTS.headlineBold,
                    fontSize: 15,
                    color: COLORS.onMidnight,
                  }}
                >
                  Card is frozen
                </Text>
                <Text
                  style={{
                    fontFamily: FONTS.bodyRegular,
                    fontSize: 12,
                    color: COLORS.onMidnightMuted,
                    textAlign: "center",
                  }}
                >
                  Tap Unfreeze below to resume payments
                </Text>
              </View>
            ) : null}
          </View>

          {/* 4-Tile Bento Action Grid */}
          <View className="flex-row gap-2">
            {/* Details / Hide */}
            <Pressable
              onPress={() => toggleCardDetails(card.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: card.detailsVisible }}
              className="flex-1 items-center justify-center rounded-2xl py-3 px-1 gap-1.5 active:scale-95"
              style={[
                {
                  backgroundColor: palette.activePillBg,
                  borderWidth: 1,
                  borderColor: palette.isDark
                    ? "rgba(196, 181, 253, 0.25)"
                    : "rgba(196, 181, 253, 0.55)",
                },
                SHADOWS.glass,
              ]}
            >
              {card.detailsVisible ? (
                <EyeOff size={19} color={palette.activePillFg} strokeWidth={2.1} />
              ) : (
                <Eye size={19} color={palette.activePillFg} strokeWidth={2.1} />
              )}
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 12,
                  color: palette.activePillFg,
                }}
              >
                {card.detailsVisible ? "Hide" : "Details"}
              </Text>
            </Pressable>

            {/* Freeze / Unfreeze */}
            <Pressable
              onPress={() => toggleFreezeCard(card.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: card.frozen }}
              className="flex-1 items-center justify-center rounded-2xl py-3 px-1 gap-1.5 active:scale-95"
              style={[
                {
                  backgroundColor: card.frozen
                    ? COLORS.warningContainer
                    : palette.glassBg,
                  borderWidth: 1,
                  borderColor: card.frozen
                    ? "rgba(217, 119, 6, 0.35)"
                    : palette.glassBorder,
                },
                SHADOWS.glass,
              ]}
            >
              <Snowflake
                size={19}
                color={card.frozen ? COLORS.onWarningContainer : palette.accent}
                strokeWidth={2.1}
              />
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 12,
                  color: card.frozen ? COLORS.onWarningContainer : palette.text,
                }}
              >
                {card.frozen ? "Unfreeze" : "Freeze"}
              </Text>
            </Pressable>

            {/* Copy No. */}
            <Pressable
              onPress={handleCopyNumber}
              accessibilityRole="button"
              accessibilityLabel="Copy card number"
              className="flex-1 items-center justify-center rounded-2xl py-3 px-1 gap-1.5 active:scale-95"
              style={[
                {
                  backgroundColor: palette.glassBg,
                  borderWidth: 1,
                  borderColor: palette.glassBorder,
                },
                SHADOWS.glass,
              ]}
            >
              {copied ? (
                <Check size={19} color={palette.positiveText} strokeWidth={2.4} />
              ) : (
                <Copy size={19} color={palette.text} strokeWidth={2} />
              )}
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 12,
                  color: copied ? palette.positiveText : palette.text,
                }}
              >
                {copied ? "Copied" : "Copy No."}
              </Text>
            </Pressable>

            {/* Card PIN */}
            <Pressable
              onPress={() => setPinVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="View Card PIN"
              className="flex-1 items-center justify-center rounded-2xl py-3 px-1 gap-1.5 active:scale-95"
              style={[
                {
                  backgroundColor: palette.glassBg,
                  borderWidth: 1,
                  borderColor: palette.glassBorder,
                },
                SHADOWS.glass,
              ]}
            >
              <Hash size={19} color={palette.text} strokeWidth={2.1} />
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 12,
                  color: palette.text,
                }}
              >
                Card PIN
              </Text>
            </Pressable>
          </View>
        </View>

        {/* 2-Column Card Insights Bento: Monthly Limit + Rewards */}
        <View className="flex-row gap-3">
          {/* Monthly Limit Card */}
          <View
            className="flex-1 justify-between rounded-2xl p-4 gap-4"
            style={[
              {
                backgroundColor: palette.glassBg,
                borderWidth: 1,
                borderColor: palette.glassBorder,
              },
              SHADOWS.glass,
            ]}
          >
            <View className="gap-0.5">
              <Text
                style={{
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 11,
                  color: palette.textMuted,
                }}
              >
                Monthly Limit
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONTS.headlineBold,
                  fontSize: 15,
                  color: palette.text,
                }}
              >
                {card.displayName}
              </Text>
            </View>

            <View className="gap-1.5">
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONTS.bodySemiBold,
                  fontSize: 12,
                  color: palette.text,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {formatINR(card.monthlySpent)} / {formatCompactINR(card.monthlyLimit)}
              </Text>
              <View
                className="rounded-full overflow-hidden"
                style={{
                  height: 8,
                  backgroundColor: palette.segmentTrack,
                }}
              >
                <View
                  style={{
                    height: "100%",
                    width: `${spentPercent}%`,
                    borderRadius: 999,
                    backgroundColor: palette.progressFill,
                  }}
                />
              </View>
            </View>
          </View>

          {/* Rewards Card */}
          <View
            className="flex-1 justify-between rounded-2xl p-4 gap-4"
            style={[
              {
                backgroundColor: COLORS.midnightNavy,
                borderWidth: 1,
                borderColor: "rgba(248, 250, 252, 0.15)",
              },
              SHADOWS.card,
            ]}
          >
            <View className="flex-row items-center justify-between gap-1">
              <Text
                style={{
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 11,
                  color: COLORS.onMidnightMuted,
                }}
              >
                Rewards
              </Text>
              <View
                className="rounded-full px-2 py-0.5"
                style={{ backgroundColor: COLORS.softLavender }}
              >
                <Text
                  style={{
                    fontFamily: FONTS.bodySemiBold,
                    fontSize: 10,
                    color: COLORS.onSoftLavender,
                  }}
                >
                  {card.rewardRate}
                </Text>
              </View>
            </View>

            <View className="gap-0.5">
              <Text
                style={{
                  fontFamily: FONTS.headlineBold,
                  fontSize: 20,
                  lineHeight: 26,
                  color: COLORS.onMidnight,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {formatINR(card.rewardEarned)}
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.bodyRegular,
                  fontSize: 11,
                  color: COLORS.onMidnightMuted,
                }}
              >
                Earned this cycle
              </Text>
            </View>
          </View>
        </View>

        {/* Card Security & Payment Controls */}
        <View className="flex-col gap-3">
          <Text
            style={{
              fontFamily: FONTS.headlineBold,
              fontSize: 17,
              lineHeight: 22,
              letterSpacing: -0.1,
              color: palette.text,
            }}
          >
            Card Controls
          </Text>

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
            {CONTROL_ROWS.map(({ key, title, subtitle, accent, Icon }) => (
              <View
                key={key}
                className="flex-row items-center justify-between gap-3 px-4 py-3"
                style={{
                  borderBottomWidth: 1,
                  borderBottomColor: palette.divider,
                }}
              >
                <View className="flex-row items-center gap-3 flex-1 min-w-0">
                  <View
                    className="items-center justify-center rounded-xl shrink-0"
                    style={{
                      width: 40,
                      height: 40,
                      backgroundColor: accent
                        ? palette.iconBoxAccentBg
                        : palette.iconBoxBg,
                    }}
                  >
                    <Icon
                      size={18}
                      color={accent ? palette.iconBoxAccentFg : palette.text}
                      strokeWidth={2}
                    />
                  </View>
                  <View className="flex-1 min-w-0">
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: FONTS.bodySemiBold,
                        fontSize: 15,
                        lineHeight: 20,
                        color: palette.text,
                      }}
                    >
                      {title}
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

                <ToggleSwitch
                  value={card.controls[key]}
                  onValueChange={() => toggleCardControl(card.id, key)}
                  accessibilityLabel={`Toggle ${title}`}
                />
              </View>
            ))}

            {/* Delete Card */}
            <Pressable
              onPress={handleDeleteCard}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${card.displayName}`}
              className="flex-row items-center justify-between gap-3 px-4 py-3"
              style={({ pressed }) =>
                pressed ? { backgroundColor: palette.rowHover } : undefined
              }
            >
              <View className="flex-row items-center gap-3 flex-1 min-w-0">
                <View
                  className="items-center justify-center rounded-xl shrink-0"
                  style={{
                    width: 40,
                    height: 40,
                    backgroundColor: errorIconBg,
                  }}
                >
                  <Trash2 size={18} color={errorFg} strokeWidth={2} />
                </View>
                <View className="flex-1 min-w-0">
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: FONTS.bodySemiBold,
                      fontSize: 15,
                      lineHeight: 20,
                      color: errorFg,
                    }}
                  >
                    Delete Card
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
                    Remove this card from your wallet
                  </Text>
                </View>
              </View>

              <ChevronRight size={16} color={errorFg} strokeWidth={2} />
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <CardPinModal
        visible={pinVisible}
        pin={card.pin}
        onClose={() => setPinVisible(false)}
      />
    </LinearGradient>
  );
}
