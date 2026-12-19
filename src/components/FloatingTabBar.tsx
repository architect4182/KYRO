import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { BlurView } from "expo-blur";
import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from "expo-glass-effect";
import { LinearGradient } from "expo-linear-gradient";
import { CreditCard, Home, ReceiptText, User } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import {
  type LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { FONTS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";

const TAB_ICONS: Record<string, typeof Home> = {
  Home,
  Cards: CreditCard,
  Activity: ReceiptText,
  Profile: User,
};

const DOCK_PADDING_H = 5;
const DOCK_PADDING_V = 5;
const DOCK_RADIUS = 36;
const LENS_SPRING = { damping: 18, stiffness: 260, mass: 0.72 };

const CAN_USE_LIQUID_GLASS =
  Platform.OS === "ios" &&
  isGlassEffectAPIAvailable() &&
  isLiquidGlassAvailable();

interface DockTabItemProps {
  label: string;
  Icon: typeof Home;
  isFocused: boolean;
  isDark: boolean;
  onPress: () => void;
}

function DockTabItem({
  label,
  Icon,
  isFocused,
  isDark,
  onPress,
}: DockTabItemProps) {
  const activeColor = isDark ? "#FFFFFF" : "#0B1120";
  const inactiveColor = isDark
    ? "rgba(255, 255, 255, 0.66)"
    : "rgba(11, 28, 48, 0.56)";

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: withSpring(isFocused ? 1.08 : 1, {
          damping: 16,
          stiffness: 280,
        }),
      },
    ],
  }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={label}
      onPress={onPress}
      className="flex-1 items-center justify-center rounded-full active:opacity-80"
      style={styles.tabPressable}
    >
      <Animated.View style={iconStyle}>
        <Icon
          size={20}
          color={isFocused ? activeColor : inactiveColor}
          strokeWidth={isFocused ? 2.35 : 1.85}
        />
      </Animated.View>
      <Text
        numberOfLines={1}
        style={{
          fontFamily: isFocused ? FONTS.bodySemiBold : FONTS.bodyMedium,
          fontSize: 10,
          lineHeight: 12,
          letterSpacing: 0.15,
          color: isFocused ? activeColor : inactiveColor,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

interface LiquidLensProps {
  tabWidth: number;
  indicatorX: SharedValue<number>;
  lensScaleX: SharedValue<number>;
  lensScaleY: SharedValue<number>;
  lensActive: SharedValue<number>;
  isDark: boolean;
}

function LiquidLens({
  tabWidth,
  indicatorX,
  lensScaleX,
  lensScaleY,
  lensActive,
  isDark,
}: LiquidLensProps) {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: indicatorX.value },
      { scaleX: lensScaleX.value },
      { scaleY: lensScaleY.value },
    ],
    shadowOpacity: isDark
      ? 0.25 + lensActive.value * 0.2
      : 0.12 + lensActive.value * 0.1,
  }));

  const highlightStyle = useAnimatedStyle(() => ({
    opacity: isDark
      ? 0.8 + lensActive.value * 0.2
      : 0.9 + lensActive.value * 0.1,
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          left: DOCK_PADDING_H,
          top: DOCK_PADDING_V,
          bottom: DOCK_PADDING_V,
          width: tabWidth,
          borderRadius: 999,
          borderCurve: "continuous",
          overflow: "hidden",
          borderTopWidth: 1,
          borderLeftWidth: 0.75,
          borderRightWidth: 0.75,
          borderBottomWidth: 0.5,
          borderTopColor: isDark
            ? "rgba(255, 255, 255, 0.42)"
            : "rgba(255, 255, 255, 0.98)",
          borderLeftColor: isDark
            ? "rgba(255, 255, 255, 0.22)"
            : "rgba(255, 255, 255, 0.85)",
          borderRightColor: isDark
            ? "rgba(255, 255, 255, 0.16)"
            : "rgba(255, 255, 255, 0.75)",
          borderBottomColor: isDark
            ? "rgba(255, 255, 255, 0.08)"
            : "rgba(11, 17, 32, 0.08)",
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: isDark ? 4 : 3 },
          shadowRadius: isDark ? 10 : 8,
          elevation: 4,
        },
        animatedStyle,
      ]}
    >
      {/* Curved Liquid Glass internal sheen */}
      <Animated.View style={[StyleSheet.absoluteFill, highlightStyle]}>
        <LinearGradient
          colors={
            isDark
              ? [
                  "rgba(255, 255, 255, 0.24)",
                  "rgba(255, 255, 255, 0.09)",
                  "rgba(255, 255, 255, 0.13)",
                ]
              : [
                  "rgba(255, 255, 255, 0.94)",
                  "rgba(255, 255, 255, 0.66)",
                  "rgba(241, 245, 249, 0.82)",
                ]
          }
          locations={[0, 0.55, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        {/* Crisp top specular crescent */}
        <LinearGradient
          colors={
            isDark
              ? ["rgba(255, 255, 255, 0.26)", "rgba(255, 255, 255, 0)"]
              : ["rgba(255, 255, 255, 0.9)", "rgba(255, 255, 255, 0)"]
          }
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.5 }}
          style={styles.topCrescent}
        />
      </Animated.View>
    </Animated.View>
  );
}

export function FloatingTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const palette = useThemeColors();
  const bottomOffset = Math.max(insets.bottom, 12);
  const routeCount = Math.max(state.routes.length, 1);

  const [trackWidth, setTrackWidth] = useState(0);
  const tabWidth = trackWidth > 0 ? trackWidth / routeCount : 0;

  const indicatorX = useSharedValue(0);
  const lensScaleX = useSharedValue(1);
  const lensScaleY = useSharedValue(1);
  const lensActive = useSharedValue(0);
  const dragStartX = useSharedValue(0);
  const tabWidthSV = useSharedValue(0);
  const isScrubbing = useSharedValue(false);

  const navigateToIndex = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(routeCount - 1, targetIdx));
      const route = state.routes[clamped];
      if (!route || clamped === state.index) return;

      const event = navigation.emit({
        type: "tabPress",
        target: route.key,
        canPreventDefault: true,
      });
      if (!event.defaultPrevented) {
        navigation.navigate(route.name);
      }
    },
    [navigation, routeCount, state.index, state.routes],
  );

  // Smooth mercury droplet glide + stretch when switching tabs
  useEffect(() => {
    if (tabWidth <= 0 || isScrubbing.value) return;

    indicatorX.value = withSpring(state.index * tabWidth, LENS_SPRING);
    lensScaleX.value = withSequence(
      withTiming(1.09, { duration: 105 }),
      withSpring(1, { damping: 14, stiffness: 260 }),
    );
    lensScaleY.value = withSequence(
      withTiming(0.95, { duration: 105 }),
      withSpring(1, { damping: 14, stiffness: 260 }),
    );
  }, [
    indicatorX,
    isScrubbing,
    lensScaleX,
    lensScaleY,
    state.index,
    tabWidth,
  ]);

  const handleTrackLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width - DOCK_PADDING_H * 2;
    const nextTabWidth = nextWidth / routeCount;
    setTrackWidth(nextWidth);
    tabWidthSV.value = nextTabWidth;
    indicatorX.value = state.index * nextTabWidth;
  };

  // Native iOS 26-style finger scrubbing across the Liquid Glass dock
  const scrubGesture = usePanGesture({
    activeOffsetX: [-6, 6],
    failOffsetY: [-16, 16],
    onActivate: () => {
      "worklet";
      isScrubbing.value = true;
      dragStartX.value = indicatorX.value;
      lensActive.value = withTiming(1, { duration: 120 });
      lensScaleX.value = withSpring(1.06, { damping: 16, stiffness: 300 });
      lensScaleY.value = withSpring(1.12, { damping: 16, stiffness: 300 });
    },
    onUpdate: (event) => {
      "worklet";
      const maxX = Math.max(0, tabWidthSV.value * (routeCount - 1));
      const raw = dragStartX.value + event.translationX;
      // Gentle rubber-band past dock edges
      if (raw < 0) {
        indicatorX.value = raw * 0.18;
      } else if (raw > maxX) {
        indicatorX.value = maxX + (raw - maxX) * 0.18;
      } else {
        indicatorX.value = raw;
      }
    },
    onDeactivate: () => {
      "worklet";
      const tw = tabWidthSV.value;
      const targetIdx =
        tw > 0
          ? Math.max(0, Math.min(routeCount - 1, Math.round(indicatorX.value / tw)))
          : state.index;

      indicatorX.value = withSpring(targetIdx * tw, LENS_SPRING);
      lensActive.value = withTiming(0, { duration: 180 });
      lensScaleX.value = withSpring(1, LENS_SPRING);
      lensScaleY.value = withSpring(1, LENS_SPRING);
      isScrubbing.value = false;

      if (targetIdx !== state.index) {
        scheduleOnRN(navigateToIndex, targetIdx);
      }
    },
    onFinalize: () => {
      "worklet";
      if (isScrubbing.value) {
        const tw = tabWidthSV.value;
        indicatorX.value = withSpring(state.index * tw, LENS_SPRING);
        lensActive.value = withTiming(0, { duration: 180 });
        lensScaleX.value = withSpring(1, LENS_SPRING);
        lensScaleY.value = withSpring(1, LENS_SPRING);
        isScrubbing.value = false;
      }
    },
  });

  const tabContent = (
    <GestureDetector gesture={scrubGesture}>
      <View
        onLayout={handleTrackLayout}
        className="flex-row items-center relative"
        style={styles.track}
      >
        {tabWidth > 0 ? (
          <LiquidLens
            tabWidth={tabWidth}
            indicatorX={indicatorX}
            lensScaleX={lensScaleX}
            lensScaleY={lensScaleY}
            lensActive={lensActive}
            isDark={palette.isDark}
          />
        ) : null}

        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            typeof options.tabBarLabel === "string"
              ? options.tabBarLabel
              : options.title !== undefined
                ? options.title
                : route.name;

          const isFocused = state.index === index;
          const Icon = TAB_ICONS[route.name] ?? Home;

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <DockTabItem
              key={route.key}
              label={label}
              Icon={Icon}
              isFocused={isFocused}
              isDark={palette.isDark}
              onPress={onPress}
            />
          );
        })}
      </View>
    </GestureDetector>
  );

  // Specular rim overlay used on non-iOS-26 fallbacks (BlurView / Android)
  const fallbackRim = (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          borderRadius: DOCK_RADIUS,
          borderCurve: "continuous",
          borderTopWidth: 1,
          borderLeftWidth: 0.75,
          borderRightWidth: 0.75,
          borderBottomWidth: 0.5,
          borderTopColor: palette.isDark
            ? "rgba(255, 255, 255, 0.34)"
            : "rgba(255, 255, 255, 0.96)",
          borderLeftColor: palette.isDark
            ? "rgba(255, 255, 255, 0.16)"
            : "rgba(255, 255, 255, 0.8)",
          borderRightColor: palette.isDark
            ? "rgba(255, 255, 255, 0.14)"
            : "rgba(255, 255, 255, 0.75)",
          borderBottomColor: palette.isDark
            ? "rgba(255, 255, 255, 0.08)"
            : "rgba(11, 17, 32, 0.08)",
        },
      ]}
    />
  );

  return (
    <View
      pointerEvents="box-none"
      style={[styles.outerContainer, { bottom: bottomOffset }]}
    >
      <View
        style={[
          styles.dockShadowWrap,
          {
            shadowOpacity: palette.isDark ? 0.5 : 0.16,
            shadowRadius: palette.isDark ? 28 : 22,
            shadowOffset: { width: 0, height: palette.isDark ? 14 : 10 },
          },
        ]}
      >
        {CAN_USE_LIQUID_GLASS ? (
          // Pure native iOS 26 Liquid Glass: omit tintColor & overflow:hidden
          // so Apple's native refraction, lensing, and curved specular rim stay intact.
          <GlassView
            glassEffectStyle="regular"
            isInteractive
            colorScheme={palette.isDark ? "dark" : "light"}
            style={styles.nativeGlassDock}
          >
            {tabContent}
          </GlassView>
        ) : Platform.OS === "ios" ? (
          <View style={styles.fallbackClip}>
            <BlurView
              intensity={68}
              tint={
                palette.isDark
                  ? "systemUltraThinMaterialDark"
                  : "systemUltraThinMaterialLight"
              }
              style={{
                backgroundColor: palette.isDark
                  ? "rgba(28, 28, 32, 0.28)"
                  : "rgba(255, 255, 255, 0.26)",
              }}
            >
              {/* Soft inner glass sheen */}
              <LinearGradient
                colors={
                  palette.isDark
                    ? [
                        "rgba(255, 255, 255, 0.14)",
                        "rgba(255, 255, 255, 0.02)",
                        "rgba(255, 255, 255, 0.05)",
                      ]
                    : [
                        "rgba(255, 255, 255, 0.55)",
                        "rgba(255, 255, 255, 0.12)",
                        "rgba(255, 255, 255, 0.28)",
                      ]
                }
                locations={[0, 0.5, 1]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={StyleSheet.absoluteFill}
                pointerEvents="none"
              />
              {tabContent}
            </BlurView>
            {fallbackRim}
          </View>
        ) : (
          <View
            style={[
              styles.fallbackClip,
              {
                backgroundColor: palette.isDark
                  ? "rgba(24, 24, 28, 0.82)"
                  : "rgba(255, 255, 255, 0.84)",
              },
            ]}
          >
            <LinearGradient
              colors={
                palette.isDark
                  ? [
                      "rgba(255, 255, 255, 0.12)",
                      "rgba(255, 255, 255, 0.02)",
                      "rgba(255, 255, 255, 0.06)",
                    ]
                  : [
                      "rgba(255, 255, 255, 0.85)",
                      "rgba(248, 250, 252, 0.5)",
                      "rgba(241, 245, 249, 0.72)",
                    ]
              }
              locations={[0, 0.5, 1]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            {tabContent}
            {fallbackRim}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    position: "absolute",
    left: 20,
    right: 20,
    alignItems: "center",
  },
  dockShadowWrap: {
    width: "100%",
    maxWidth: 392,
    borderRadius: DOCK_RADIUS,
    borderCurve: "continuous",
    shadowColor: "#000000",
    elevation: 14,
  },
  nativeGlassDock: {
    width: "100%",
    borderRadius: DOCK_RADIUS,
    borderCurve: "continuous",
  },
  fallbackClip: {
    width: "100%",
    borderRadius: DOCK_RADIUS,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  track: {
    paddingHorizontal: DOCK_PADDING_H,
    paddingVertical: DOCK_PADDING_V,
  },
  tabPressable: {
    paddingVertical: 8,
    gap: 3,
  },
  topCrescent: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "55%",
  },
});
