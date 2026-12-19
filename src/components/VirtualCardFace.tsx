import { LinearGradient } from "expo-linear-gradient";
import { Wifi } from "lucide-react-native";
import { Image, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

import { CARD_ASPECT_RATIO, COLORS, FONTS } from "../constants/theme";
import type { VirtualCard } from "../types/wallet";

const CARD_BACKGROUNDS = {
  amex: require("../../assets/cards/amex-bg.jpg"),
  mastercard: require("../../assets/cards/mastercard-bg.jpg"),
  visa: require("../../assets/cards/visa-bg.jpg"),
} as const;

interface VirtualCardFaceProps {
  card: VirtualCard;
  showBrandBadge?: boolean;
  borderRadius?: number;
  previewOnly?: boolean;
  showKindInTier?: boolean;
}

function EmvChip() {
  return (
    <LinearGradient
      colors={[COLORS.onMidnight, COLORS.lightOutlineVariant, COLORS.lightOutline]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: 40,
        height: 28,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: "rgba(248,250,252,0.7)",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg width={28} height={18} viewBox="0 0 28 18" fill="none">
        <Rect
          x={1}
          y={1}
          width={26}
          height={16}
          rx={2}
          stroke={COLORS.midnightNavy}
          strokeOpacity={0.45}
          strokeWidth={1}
        />
        <Path
          d="M9 1V17M19 1V17M1 9H9M19 9H27"
          stroke={COLORS.midnightNavy}
          strokeOpacity={0.45}
          strokeWidth={1}
        />
      </Svg>
    </LinearGradient>
  );
}

function BrandBadge({ brand, dark = false }: { brand: string; dark?: boolean }) {
  return (
    <View
      style={{
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        backgroundColor: dark ? "rgba(11, 17, 32, 0.58)" : "rgba(248, 250, 252, 0.14)",
        borderWidth: 1,
        borderColor: "rgba(248, 250, 252, 0.2)",
      }}
    >
      <Text
        style={{
          fontFamily: FONTS.headlineBold,
          fontSize: 11,
          letterSpacing: 1.8,
          color: COLORS.onMidnight,
        }}
      >
        {brand}
      </Text>
    </View>
  );
}

export function VirtualCardFace({
  card,
  showBrandBadge = false,
  borderRadius = 24,
  previewOnly = false,
  showKindInTier = false,
}: VirtualCardFaceProps) {
  const showDetails = !previewOnly && card.detailsVisible;

  if (card.network === "amex") {
    return (
      <View
        style={{
          width: "100%",
          aspectRatio: CARD_ASPECT_RATIO,
          borderRadius,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: "rgba(248, 250, 252, 0.25)",
          backgroundColor: COLORS.midnightNavy,
          position: "relative",
        }}
      >
        {/* Photorealistic brushed obsidian titanium metal texture */}
        <Image
          source={CARD_BACKGROUNDS.amex}
          resizeMode="cover"
          style={styles.cardBg}
          accessibilityIgnoresInvertColors
        />
        {/* Subtle depth & legibility scrim */}
        <LinearGradient
          colors={[
            "rgba(11, 17, 32, 0.45)",
            "rgba(11, 17, 32, 0.12)",
            "rgba(11, 17, 32, 0.5)",
          ]}
          locations={[0, 0.5, 1]}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={styles.cardScrim}
        />

        <View style={styles.cardInner}>
          {/* Top Row */}
          <View
            className="flex-row items-start"
            style={{ justifyContent: showBrandBadge ? "space-between" : "flex-end" }}
          >
            {showBrandBadge ? <BrandBadge brand={card.brand} dark /> : null}
            <View className="items-end">
              <Text
                style={{
                  fontFamily: FONTS.headlineBold,
                  fontSize: 15,
                  lineHeight: 16,
                  letterSpacing: 1.4,
                  color: COLORS.onMidnight,
                }}
              >
                AMERICAN
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.headlineBold,
                  fontSize: 15,
                  lineHeight: 16,
                  letterSpacing: 1.4,
                  color: COLORS.onMidnight,
                }}
              >
                EXPRESS
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 11,
                  lineHeight: 14,
                  letterSpacing: 2.2,
                  color: "rgba(248, 250, 252, 0.9)",
                  marginTop: 4,
                }}
              >
                {card.tier}
              </Text>
            </View>
          </View>

          {/* Middle Row */}
          <View className="flex-row items-center justify-between">
            <EmvChip />
            <View
              className="flex-row items-center gap-1.5"
              style={{
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 6,
                backgroundColor: "rgba(11, 17, 32, 0.56)",
                borderWidth: 1,
                borderColor: "rgba(248, 250, 252, 0.2)",
              }}
            >
              <View style={{ transform: [{ rotate: "90deg" }] }}>
                <Wifi size={14} color={COLORS.onMidnight} strokeWidth={2.2} />
              </View>
              <Text
                style={{
                  fontFamily: FONTS.monoMedium,
                  fontSize: 12,
                  letterSpacing: 0.6,
                  color: COLORS.onMidnight,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {showDetails ? card.cvvFull : card.cvvMasked}
              </Text>
            </View>
          </View>

          {/* Bottom Row */}
          <View className="flex-col gap-1">
            {showDetails ? (
              <View
                className="flex-row items-center self-start gap-3"
                style={{
                  backgroundColor: "rgba(11, 17, 32, 0.72)",
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 6,
                  borderWidth: 1,
                  borderColor: "rgba(248, 250, 252, 0.18)",
                }}
              >
                <Text
                  style={{
                    fontFamily: FONTS.monoMedium,
                    fontSize: 12,
                    letterSpacing: 1,
                    color: COLORS.onMidnight,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {card.fullNumber}
                </Text>
                <Text
                  style={{
                    fontFamily: FONTS.monoMedium,
                    fontSize: 12,
                    color: COLORS.onMidnightMuted,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {card.expiry}
                </Text>
              </View>
            ) : null}
            <Text
              style={{
                fontFamily: FONTS.bodySemiBold,
                fontSize: 12,
                letterSpacing: 1.6,
                color: COLORS.onMidnight,
              }}
            >
              {card.holderName}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  if (card.network === "mastercard") {
    return (
      <View
        style={{
          width: "100%",
          aspectRatio: CARD_ASPECT_RATIO,
          borderRadius,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: "rgba(248, 250, 252, 0.25)",
          backgroundColor: COLORS.midnightNavy,
          position: "relative",
        }}
      >
        {/* Photorealistic midnight contour waves texture */}
        <Image
          source={CARD_BACKGROUNDS.mastercard}
          resizeMode="cover"
          style={styles.cardBg}
          accessibilityIgnoresInvertColors
        />
        {/* Subtle depth & legibility scrim */}
        <LinearGradient
          colors={[
            "rgba(11, 17, 32, 0.48)",
            "rgba(11, 17, 32, 0.08)",
            "rgba(11, 17, 32, 0.36)",
          ]}
          locations={[0, 0.5, 1]}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={styles.cardScrim}
        />

        <View style={styles.cardInner}>
          {/* Top Row */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              {showBrandBadge ? <BrandBadge brand={card.brand} /> : null}
              <Text
                style={{
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 11,
                  letterSpacing: 1,
                  color: "rgba(248, 250, 252, 0.9)",
                  textTransform: "uppercase",
                }}
              >
                {card.tier}
              </Text>
            </View>
            <View style={{ transform: [{ rotate: "90deg" }] }}>
              <Wifi size={18} color={COLORS.onMidnightMuted} strokeWidth={2} />
            </View>
          </View>

          {/* Middle Row */}
          <View className="flex-col gap-2">
            <EmvChip />
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{
                fontFamily: FONTS.monoMedium,
                fontSize: 15,
                lineHeight: 20,
                letterSpacing: 1.4,
                color: COLORS.onMidnight,
                fontVariant: ["tabular-nums"],
              }}
            >
              {showDetails ? card.fullNumber : card.maskedNumber}
            </Text>
          </View>

          {/* Bottom Row */}
          <View className="flex-row items-end justify-between">
            <View className="flex-row items-center gap-4">
              <View>
                <Text
                  style={{
                    fontFamily: FONTS.bodyMedium,
                    fontSize: 9,
                    letterSpacing: 0.6,
                    color: COLORS.onMidnightMuted,
                    textTransform: "uppercase",
                  }}
                >
                  Cardholder
                </Text>
                <Text
                  style={{
                    fontFamily: FONTS.bodySemiBold,
                    fontSize: 11,
                    letterSpacing: 0.8,
                    color: COLORS.onMidnight,
                  }}
                >
                  {card.holderName}
                </Text>
              </View>
              <View>
                <Text
                  style={{
                    fontFamily: FONTS.bodyMedium,
                    fontSize: 9,
                    letterSpacing: 0.6,
                    color: COLORS.onMidnightMuted,
                    textTransform: "uppercase",
                  }}
                >
                  Expires
                </Text>
                <Text
                  style={{
                    fontFamily: FONTS.monoMedium,
                    fontSize: 12,
                    color: COLORS.onMidnight,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {card.expiry}
                </Text>
              </View>
              {!previewOnly ? (
                <View>
                  <Text
                    style={{
                      fontFamily: FONTS.bodyMedium,
                      fontSize: 9,
                      letterSpacing: 0.6,
                      color: COLORS.onMidnightMuted,
                      textTransform: "uppercase",
                    }}
                  >
                    CVV
                  </Text>
                  <Text
                    style={{
                      fontFamily: FONTS.monoMedium,
                      fontSize: 12,
                      color: COLORS.onMidnight,
                      fontVariant: ["tabular-nums"],
                    }}
                  >
                    {showDetails ? card.cvvFull : card.cvvMasked}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Mastercard overlapping circles */}
            <View className="items-end">
              <Svg width={44} height={28} viewBox="0 0 44 28" fill="none">
                <Circle cx={15} cy={14} r={11} fill={COLORS.mastercardRed} />
                <Circle cx={29} cy={14} r={11} fill={COLORS.mastercardOrange} />
                <Path
                  d="M22 5.35a11 11 0 0 0 0 17.3 11 11 0 0 0 0-17.3Z"
                  fill="#FF5F00"
                />
              </Svg>
              <Text
                style={{
                  fontFamily: FONTS.bodyRegular,
                  fontSize: 9,
                  lineHeight: 10,
                  letterSpacing: -0.2,
                  color: "rgba(248, 250, 252, 0.9)",
                }}
              >
                mastercard
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  }

  // VISA Infinite
  return (
    <View
      style={{
        width: "100%",
        aspectRatio: CARD_ASPECT_RATIO,
        borderRadius,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "rgba(248, 250, 252, 0.25)",
        backgroundColor: COLORS.midnightNavy,
        position: "relative",
      }}
    >
      {/* Photorealistic obsidian sapphire prism glass texture */}
      <Image
        source={CARD_BACKGROUNDS.visa}
        resizeMode="cover"
        style={styles.cardBg}
        accessibilityIgnoresInvertColors
      />
      {/* Subtle depth & legibility scrim */}
      <LinearGradient
        colors={[
          "rgba(11, 17, 32, 0.45)",
          "rgba(11, 17, 32, 0.08)",
          "rgba(11, 17, 32, 0.38)",
        ]}
        locations={[0, 0.5, 1]}
        start={{ x: 0, y: 1 }}
        end={{ x: 1, y: 0 }}
        style={styles.cardScrim}
      />

      <View style={styles.cardInner}>
        {/* Top Row */}
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            {showBrandBadge ? <BrandBadge brand={card.brand} /> : null}
            <Text
              style={{
                fontFamily: FONTS.bodyMedium,
                fontSize: 11,
                letterSpacing: 1,
                color: "rgba(248, 250, 252, 0.9)",
                textTransform: "uppercase",
              }}
            >
              {showKindInTier && card.kind === "virtual"
                ? `${card.tier} · Virtual`
                : card.tier}
            </Text>
          </View>
          <View style={{ transform: [{ rotate: "90deg" }] }}>
            <Wifi size={18} color={COLORS.onMidnightMuted} strokeWidth={2} />
          </View>
        </View>

        {/* Middle Row */}
        <View className="flex-col gap-2">
          <EmvChip />
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={{
              fontFamily: FONTS.monoMedium,
              fontSize: 15,
              lineHeight: 20,
              letterSpacing: 1.4,
              color: COLORS.onMidnight,
              fontVariant: ["tabular-nums"],
            }}
          >
            {showDetails ? card.fullNumber : card.maskedNumber}
          </Text>
        </View>

        {/* Bottom Row */}
        <View className="flex-row items-end justify-between">
          <View className="flex-row items-center gap-4">
            <View>
              <Text
                style={{
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 9,
                  letterSpacing: 0.6,
                  color: COLORS.onMidnightMuted,
                  textTransform: "uppercase",
                }}
              >
                Cardholder
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.bodySemiBold,
                  fontSize: 11,
                  letterSpacing: 0.8,
                  color: COLORS.onMidnight,
                }}
              >
                {card.holderName}
              </Text>
            </View>
            <View>
              <Text
                style={{
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 9,
                  letterSpacing: 0.6,
                  color: COLORS.onMidnightMuted,
                  textTransform: "uppercase",
                }}
              >
                Expires
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.monoMedium,
                  fontSize: 12,
                  color: COLORS.onMidnight,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {card.expiry}
              </Text>
            </View>
            {!previewOnly ? (
              <View>
                <Text
                  style={{
                    fontFamily: FONTS.bodyMedium,
                    fontSize: 9,
                    letterSpacing: 0.6,
                    color: COLORS.onMidnightMuted,
                    textTransform: "uppercase",
                  }}
                >
                  CVV
                </Text>
                <Text
                  style={{
                    fontFamily: FONTS.monoMedium,
                    fontSize: 12,
                    color: COLORS.onMidnight,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {showDetails ? card.cvvFull : card.cvvMasked}
                </Text>
              </View>
            ) : null}
          </View>

          <View className="items-end">
            <Svg width={58} height={18} viewBox="0 0 62 20" fill="none">
              <Path
                d="M26.2 1.2L22.5 18.8H18.1L21.8 1.2H26.2ZM44.7 12.6L47 6.3L48.3 12.6H44.7ZM49.6 18.8H53.7L50.1 1.2H46.3C45.5 1.2 44.8 1.7 44.5 2.4L38.1 18.8H42.7L43.6 16.3H49.1L49.6 18.8ZM38.6 13C38.6 8.3 32.1 8 32.2 5.9C32.2 5.3 32.8 4.6 34.1 4.4C34.8 4.3 36.6 4.2 38.7 5.2L39.5 1.6C38.4 1.2 37 0.8 35.2 0.8C30.8 0.8 27.7 3.1 27.7 6.4C27.7 8.9 29.9 10.2 31.6 11C33.3 11.9 33.9 12.4 33.9 13.2C33.9 14.4 32.5 14.9 31.2 14.9C28.9 14.9 27.6 14.3 26.5 13.8L25.7 17.6C26.8 18.1 28.8 18.5 30.8 18.5C35.5 18.5 38.6 16.2 38.6 13ZM18.8 1.2L11.7 18.8H7.1L3.6 4.8C3.4 4 3.2 3.7 2.6 3.3C1.6 2.8 0 2.3 0 2.3L0.1 1.2H7.5C8.5 1.2 9.4 1.9 9.6 3L11.4 12.6L15.9 1.2H18.8Z"
                fill={COLORS.onMidnight}
              />
            </Svg>
            <Text
              style={{
                fontFamily: FONTS.bodyMedium,
                fontSize: 9,
                lineHeight: 11,
                letterSpacing: 1.6,
                color: "rgba(248, 250, 252, 0.8)",
                textTransform: "uppercase",
                marginTop: 2,
              }}
            >
              {card.tier}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardBg: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
  },
  cardScrim: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  cardInner: {
    flex: 1,
    padding: 16,
    justifyContent: "space-between",
  },
});
