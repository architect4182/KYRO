import { Eye, EyeOff, Snowflake } from "lucide-react-native";
import { useCallback, useLayoutEffect, useState } from "react";
import { type LayoutChangeEvent, Pressable, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { CARD_ASPECT_RATIO, COLORS, FONTS, SHADOWS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";
import type { VirtualCard } from "../types/wallet";
import { VirtualCardFace } from "./VirtualCardFace";

const STACK_STEP_Y = 12;
const STACK_SCALE_STEP = 0.05;
const SWIPE_VELOCITY_THRESHOLD = 460;
const RETURN_SPRING = { damping: 20, stiffness: 260, mass: 0.75 };

interface VirtualCardDeckProps {
  cards: VirtualCard[];
  activeCardId: string;
  onSelectCard: (id: string) => void;
  onCycleCard: (direction: 1 | -1) => void;
  onToggleFreeze: (id: string) => void;
  onToggleDetails: (id: string) => void;
}

interface FrozenOverlayProps {
  visible: boolean;
}

function FrozenOverlay({ visible }: FrozenOverlayProps) {
  if (!visible) return null;
  return (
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
  );
}

interface DeckCardItemProps {
  card: VirtualCard;
  offset: number;
  dragX: SharedValue<number>;
  dragY: SharedValue<number>;
  deckWidthSV: SharedValue<number>;
  hasMultipleCards: boolean;
  onPress: () => void;
}

function DeckCardItem({
  card,
  offset,
  dragX,
  dragY,
  deckWidthSV,
  hasMultipleCards,
  onPress,
}: DeckCardItemProps) {
  const isFront = offset === 0;

  const animatedStyle = useAnimatedStyle(() => {
    const exitDist = Math.max(deckWidthSV.value + 72, 260);
    const dx = dragX.value;
    const dy = dragY.value;

    if (!hasMultipleCards) {
      return {
        zIndex: 40,
        elevation: 16,
        opacity: 1,
        transform: [
          { translateX: dx * 0.2 },
          { translateY: dy * 0.15 },
          {
            rotateZ: `${interpolate(
              dx,
              [-exitDist, exitDist],
              [-4, 4],
              Extrapolation.CLAMP,
            )}deg`,
          },
        ],
      };
    }

    const p = Math.min(Math.abs(dx) / exitDist, 1);
    const eased = 1 - (1 - p) * (1 - p);

    if (dx <= 0) {
      // Idle or Swiping LEFT → advance to next card
      if (offset === 0) {
        return {
          zIndex: 40,
          elevation: 16,
          opacity: interpolate(p, [0, 0.55, 1], [1, 0.96, 0.12], Extrapolation.CLAMP),
          transform: [
            { translateX: dx },
            { translateY: dy + eased * 12 },
            {
              rotateZ: `${interpolate(
                dx,
                [-exitDist, 0],
                [-13, 0],
                Extrapolation.CLAMP,
              )}deg`,
            },
            { scale: 1 - eased * 0.04 },
          ],
        };
      }

      if (offset === 1) {
        return {
          zIndex: 30,
          elevation: 10,
          opacity: 0.92 + 0.08 * eased,
          transform: [
            { translateY: STACK_STEP_Y * (1 - eased) },
            { scale: 1 - STACK_SCALE_STEP * (1 - eased) },
          ],
        };
      }

      if (offset === 2) {
        return {
          zIndex: 20,
          elevation: 5,
          opacity: 0.82 + 0.1 * eased,
          transform: [
            { translateY: STACK_STEP_Y * (2 - eased) },
            { scale: 1 - STACK_SCALE_STEP * (2 - eased) },
          ],
        };
      }

      // offset === 3 smoothly emerges behind slot 2
      return {
        zIndex: 10,
        elevation: 1,
        opacity: 0.82 * eased,
        transform: [
          { translateY: STACK_STEP_Y * (3 - eased) },
          { scale: 1 - STACK_SCALE_STEP * (3 - eased) },
        ],
      };
    }

    // Swiping RIGHT → current stack tucks cleanly back one slot as prev card glides in
    if (offset === 0) {
      return {
        zIndex: 40,
        elevation: 16,
        opacity: 1 - 0.08 * eased,
        transform: [
          { translateY: STACK_STEP_Y * eased },
          { scale: 1 - STACK_SCALE_STEP * eased },
        ],
      };
    }

    if (offset === 1) {
      return {
        zIndex: 30,
        elevation: 10,
        opacity: 0.92 - 0.1 * eased,
        transform: [
          { translateY: STACK_STEP_Y * (1 + eased) },
          { scale: 1 - STACK_SCALE_STEP * (1 + eased) },
        ],
      };
    }

    if (offset === 2) {
      return {
        zIndex: 20,
        elevation: 5,
        opacity: 0.82 * (1 - eased),
        transform: [
          { translateY: STACK_STEP_Y * (2 + eased) },
          { scale: 1 - STACK_SCALE_STEP * (2 + eased) },
        ],
      };
    }

    return {
      zIndex: 10,
      elevation: 1,
      opacity: 0,
      transform: [{ translateY: STACK_STEP_Y * 3 }, { scale: 0.85 }],
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
        },
        SHADOWS.card,
        animatedStyle,
      ]}
    >
      <Pressable
        disabled={isFront}
        onPress={onPress}
        accessibilityRole={isFront ? undefined : "button"}
        accessibilityLabel={isFront ? undefined : `Bring ${card.network} card to front`}
      >
        <VirtualCardFace card={card} showBrandBadge={false} />
        <FrozenOverlay visible={isFront && card.frozen} />
      </Pressable>
    </Animated.View>
  );
}

interface IncomingPrevCardProps {
  card: VirtualCard;
  dragX: SharedValue<number>;
  dragY: SharedValue<number>;
  deckWidthSV: SharedValue<number>;
}

function IncomingPrevCard({
  card,
  dragX,
  dragY,
  deckWidthSV,
}: IncomingPrevCardProps) {
  const animatedStyle = useAnimatedStyle(() => {
    const exitDist = Math.max(deckWidthSV.value + 72, 260);
    const dx = dragX.value;

    if (dx <= 0.5) {
      return {
        opacity: 0,
        zIndex: 50,
        elevation: 0,
        transform: [{ translateX: -exitDist }, { scale: 0.94 }],
      };
    }

    const p = Math.min(dx / exitDist, 1);
    const eased = 1 - (1 - p) * (1 - p);

    return {
      zIndex: 50,
      elevation: 22,
      opacity: interpolate(p, [0, 0.22, 1], [0.22, 0.96, 1], Extrapolation.CLAMP),
      transform: [
        { translateX: -exitDist + dx },
        { translateY: dragY.value * 0.55 + (1 - eased) * 14 },
        {
          rotateZ: `${interpolate(
            p,
            [0, 1],
            [-11, 0],
            Extrapolation.CLAMP,
          )}deg`,
        },
        { scale: 0.94 + 0.06 * eased },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
        },
        SHADOWS.card,
        animatedStyle,
      ]}
    >
      <VirtualCardFace card={card} showBrandBadge={false} />
      <FrozenOverlay visible={card.frozen} />
    </Animated.View>
  );
}

interface DeckDotProps {
  active: boolean;
  label: string;
  activeColor: string;
  inactiveColor: string;
  onPress: () => void;
}

function DeckDot({
  active,
  label,
  activeColor,
  inactiveColor,
  onPress,
}: DeckDotProps) {
  const style = useAnimatedStyle(() => ({
    width: withSpring(active ? 18 : 6, { damping: 18, stiffness: 260 }),
    backgroundColor: active ? activeColor : inactiveColor,
  }));

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
    >
      <Animated.View style={[{ height: 6, borderRadius: 3 }, style]} />
    </Pressable>
  );
}

export function VirtualCardDeck({
  cards,
  activeCardId,
  onSelectCard,
  onCycleCard,
  onToggleFreeze,
  onToggleDetails,
}: VirtualCardDeckProps) {
  const palette = useThemeColors();
  const [deckWidth, setDeckWidth] = useState(0);

  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const isAnimating = useSharedValue(false);
  const deckWidthSV = useSharedValue(340);

  const activeIdx = Math.max(
    0,
    cards.findIndex((card) => card.id === activeCardId),
  );
  const activeCard = cards[activeIdx] ?? cards[0];
  const hasMultipleCards = cards.length > 1;
  const prevCard = hasMultipleCards
    ? cards[(activeIdx - 1 + cards.length) % cards.length]
    : undefined;

  const cardHeight = deckWidth > 0 ? deckWidth / CARD_ASPECT_RATIO : 210;
  const deckPaddingBottom = Math.min(Math.max(cards.length - 1, 0), 3) * STACK_STEP_Y + 12;

  // Reset drag values synchronously on the exact commit where activeCardId swaps
  // so every card lands on identical pixels with zero flicker.
  useLayoutEffect(() => {
    dragX.value = 0;
    dragY.value = 0;
    isAnimating.value = false;
  }, [activeCardId, dragX, dragY, isAnimating]);

  const animateAndCycle = useCallback(
    (direction: 1 | -1) => {
      if (!hasMultipleCards || isAnimating.value) return;
      isAnimating.value = true;
      const exitDist = Math.max(deckWidthSV.value + 72, 260);
      const targetX = direction === 1 ? -exitDist : exitDist;
      dragY.value = withTiming(0, { duration: 220 });
      dragX.value = withTiming(
        targetX,
        { duration: 260, easing: Easing.out(Easing.cubic) },
        (finished) => {
          "worklet";
          if (finished) {
            scheduleOnRN(onCycleCard, direction);
          } else {
            isAnimating.value = false;
          }
        },
      );
    },
    [hasMultipleCards, isAnimating, deckWidthSV, dragX, dragY, onCycleCard],
  );

  const handleSelectByIndex = useCallback(
    (targetIdx: number) => {
      if (targetIdx === activeIdx || !hasMultipleCards) return;
      const nextIdx = (activeIdx + 1) % cards.length;
      const prevIdx = (activeIdx - 1 + cards.length) % cards.length;

      if (targetIdx === nextIdx) {
        animateAndCycle(1);
      } else if (targetIdx === prevIdx) {
        animateAndCycle(-1);
      } else {
        onSelectCard(cards[targetIdx].id);
      }
    },
    [activeIdx, animateAndCycle, cards, hasMultipleCards, onSelectCard],
  );

  const panGesture = usePanGesture({
    activeOffsetX: [-8, 8],
    failOffsetY: [-14, 14],
    onUpdate: (event) => {
      "worklet";
      if (isAnimating.value) return;
      dragX.value = event.translationX;
      dragY.value = event.translationY * 0.14;
    },
    onDeactivate: (event) => {
      "worklet";
      if (isAnimating.value) return;
      if (!hasMultipleCards) {
        dragX.value = withSpring(0, RETURN_SPRING);
        dragY.value = withSpring(0, RETURN_SPRING);
        return;
      }

      const exitDist = Math.max(deckWidthSV.value + 72, 260);
      const distanceThreshold = Math.max(70, deckWidthSV.value * 0.24);
      const shouldSwipe =
        Math.abs(event.translationX) > distanceThreshold ||
        Math.abs(event.velocityX) > SWIPE_VELOCITY_THRESHOLD;

      if (!shouldSwipe) {
        dragX.value = withSpring(0, RETURN_SPRING);
        dragY.value = withSpring(0, RETURN_SPRING);
        return;
      }

      const swipingLeft =
        Math.abs(event.velocityX) > SWIPE_VELOCITY_THRESHOLD
          ? event.velocityX < 0
          : event.translationX < 0;
      const direction: 1 | -1 = swipingLeft ? 1 : -1;
      const targetX = swipingLeft ? -exitDist : exitDist;
      const remaining = Math.max(0, Math.abs(targetX - dragX.value));
      const speed = Math.max(Math.abs(event.velocityX), 1250);
      const duration = Math.min(240, Math.max(135, (remaining / speed) * 1000));

      isAnimating.value = true;
      dragY.value = withTiming(0, { duration });
      dragX.value = withTiming(
        targetX,
        { duration, easing: Easing.out(Easing.cubic) },
        (finished) => {
          "worklet";
          if (finished) {
            scheduleOnRN(onCycleCard, direction);
          } else {
            isAnimating.value = false;
          }
        },
      );
    },
    onFinalize: () => {
      "worklet";
      if (!isAnimating.value && (dragX.value !== 0 || dragY.value !== 0)) {
        dragX.value = withSpring(0, RETURN_SPRING);
        dragY.value = withSpring(0, RETURN_SPRING);
      }
    },
  });

  const handleLayout = (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;
    setDeckWidth(width);
    deckWidthSV.value = width;
  };

  if (!activeCard) return null;

  const visibleCards = cards
    .map((card, idx) => ({
      card,
      idx,
      offset: (idx - activeIdx + cards.length) % cards.length,
    }))
    .filter(({ offset }) => offset < 4)
    .sort((a, b) => b.offset - a.offset);

  const activeDotColor = palette.isDark ? COLORS.softLavender : COLORS.midnightNavy;
  const inactiveDotColor = palette.isDark
    ? COLORS.darkSurfaceContainerHighest
    : COLORS.lightOutlineVariant;

  return (
    <View className="flex-col gap-3">
      {/* Section Header */}
      <View className="flex-row items-center justify-between">
        <Text
          style={{
            fontFamily: FONTS.headlineBold,
            fontSize: 17,
            lineHeight: 22,
            letterSpacing: -0.1,
            color: palette.text,
          }}
        >
          Virtual Card
        </Text>

        {activeCard.frozen ? (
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
        ) : (
          <View className="flex-row items-center gap-1.5">
            {cards.map((card, idx) => (
              <DeckDot
                key={card.id}
                active={card.id === activeCard.id}
                label={`Select ${card.network} card`}
                activeColor={activeDotColor}
                inactiveColor={inactiveDotColor}
                onPress={() => handleSelectByIndex(idx)}
              />
            ))}
          </View>
        )}
      </View>

      {/* Stacked Swipeable Card Deck */}
      <GestureDetector gesture={panGesture}>
        <View
          onLayout={handleLayout}
          style={{
            height: cardHeight + deckPaddingBottom,
            position: "relative",
          }}
        >
          {visibleCards.map(({ card, idx, offset }) => (
            <DeckCardItem
              key={card.id}
              card={card}
              offset={offset}
              dragX={dragX}
              dragY={dragY}
              deckWidthSV={deckWidthSV}
              hasMultipleCards={hasMultipleCards}
              onPress={() => handleSelectByIndex(idx)}
            />
          ))}

          {prevCard ? (
            <IncomingPrevCard
              key={`prev-${prevCard.id}`}
              card={prevCard}
              dragX={dragX}
              dragY={dragY}
              deckWidthSV={deckWidthSV}
            />
          ) : null}
        </View>
      </GestureDetector>

      {/* Freeze & Show Details Controls */}
      <View className="flex-row gap-3">
        <Pressable
          onPress={() => onToggleFreeze(activeCard.id)}
          accessibilityRole="button"
          accessibilityState={{ selected: activeCard.frozen }}
          className="flex-1 flex-row items-center justify-center gap-2 rounded-full py-2.5 px-4 active:scale-95"
          style={[
            {
              backgroundColor: activeCard.frozen
                ? COLORS.warningContainer
                : palette.glassBg,
              borderWidth: 1,
              borderColor: activeCard.frozen
                ? "rgba(217, 119, 6, 0.35)"
                : palette.glassBorder,
            },
            SHADOWS.glass,
          ]}
        >
          <Snowflake
            size={15}
            color={activeCard.frozen ? COLORS.onWarningContainer : palette.accent}
            strokeWidth={2.1}
          />
          <Text
            style={{
              fontFamily: FONTS.bodySemiBold,
              fontSize: 12,
              color: activeCard.frozen ? COLORS.onWarningContainer : palette.text,
            }}
          >
            {activeCard.frozen ? "Unfreeze Card" : "Freeze Card"}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => onToggleDetails(activeCard.id)}
          accessibilityRole="button"
          accessibilityState={{ selected: activeCard.detailsVisible }}
          className="flex-1 flex-row items-center justify-center gap-2 rounded-full py-2.5 px-4 active:scale-95"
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
          {activeCard.detailsVisible ? (
            <EyeOff size={15} color={palette.activePillFg} strokeWidth={2.1} />
          ) : (
            <Eye size={15} color={palette.activePillFg} strokeWidth={2.1} />
          )}
          <Text
            style={{
              fontFamily: FONTS.bodySemiBold,
              fontSize: 12,
              color: palette.activePillFg,
            }}
          >
            {activeCard.detailsVisible ? "Hide Details" : "Show Details"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
