import { useEffect, useRef } from "react";
import { Animated, Easing, Image, View } from "react-native";

import { FONTS } from "../constants/theme";

interface LaunchScreenProps {
  onFinish: () => void;
}

const TOTAL_DURATION_MS = 3000;

export function LaunchScreen({ onFinish }: LaunchScreenProps) {
  const containerOpacity = useRef(new Animated.Value(1)).current;
  const containerScale = useRef(new Animated.Value(1)).current;

  const emblemOpacity = useRef(new Animated.Value(0)).current;
  const emblemScale = useRef(new Animated.Value(0.82)).current;

  const ringOpacity = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.75)).current;

  const wordmarkOpacity = useRef(new Animated.Value(0)).current;
  const wordmarkTranslateX = useRef(new Animated.Value(14)).current;

  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineTranslateY = useRef(new Animated.Value(8)).current;

  const barTranslateX = useRef(new Animated.Value(-148)).current;
  const barContainerOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const easeOut = Easing.out(Easing.cubic);
    const easeInOut = Easing.inOut(Easing.ease);

    const sequence = Animated.parallel([
      // 1. Emblem entrance (0–650ms) + subtle breathe (1100–2500ms)
      Animated.sequence([
        Animated.parallel([
          Animated.timing(emblemOpacity, {
            toValue: 1,
            duration: 600,
            easing: easeOut,
            useNativeDriver: true,
          }),
          Animated.timing(emblemScale, {
            toValue: 1,
            duration: 650,
            easing: easeOut,
            useNativeDriver: true,
          }),
        ]),
        Animated.delay(450),
        Animated.timing(emblemScale, {
          toValue: 1.035,
          duration: 700,
          easing: easeInOut,
          useNativeDriver: true,
        }),
        Animated.timing(emblemScale, {
          toValue: 1,
          duration: 700,
          easing: easeInOut,
          useNativeDriver: true,
        }),
      ]),

      // 2. Subtle expanding monochrome ring pulse (150–1350ms)
      Animated.sequence([
        Animated.delay(150),
        Animated.parallel([
          Animated.sequence([
            Animated.timing(ringOpacity, {
              toValue: 0.24,
              duration: 300,
              easing: easeOut,
              useNativeDriver: true,
            }),
            Animated.timing(ringOpacity, {
              toValue: 0,
              duration: 900,
              easing: easeOut,
              useNativeDriver: true,
            }),
          ]),
          Animated.timing(ringScale, {
            toValue: 1.75,
            duration: 1200,
            easing: easeOut,
            useNativeDriver: true,
          }),
        ]),
      ]),

      // 3. Wordmark slide & fade in (450–1050ms)
      Animated.sequence([
        Animated.delay(450),
        Animated.parallel([
          Animated.timing(wordmarkOpacity, {
            toValue: 1,
            duration: 550,
            easing: easeOut,
            useNativeDriver: true,
          }),
          Animated.timing(wordmarkTranslateX, {
            toValue: 0,
            duration: 600,
            easing: easeOut,
            useNativeDriver: true,
          }),
        ]),
      ]),

      // 4. Tagline fade up (850–1450ms)
      Animated.sequence([
        Animated.delay(850),
        Animated.parallel([
          Animated.timing(taglineOpacity, {
            toValue: 1,
            duration: 550,
            easing: easeOut,
            useNativeDriver: true,
          }),
          Animated.timing(taglineTranslateY, {
            toValue: 0,
            duration: 600,
            easing: easeOut,
            useNativeDriver: true,
          }),
        ]),
      ]),

      // 5. Minimal hairline progress bar (700–2550ms)
      Animated.sequence([
        Animated.delay(700),
        Animated.parallel([
          Animated.timing(barContainerOpacity, {
            toValue: 1,
            duration: 280,
            easing: easeOut,
            useNativeDriver: true,
          }),
          Animated.timing(barTranslateX, {
            toValue: 0,
            duration: 1850,
            easing: Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
      ]),

      // 6. Smooth exit fade & micro zoom (2550–3000ms)
      Animated.sequence([
        Animated.delay(2550),
        Animated.parallel([
          Animated.timing(containerOpacity, {
            toValue: 0,
            duration: 450,
            easing: Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(containerScale, {
            toValue: 1.03,
            duration: 450,
            easing: Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]);

    sequence.start();
    const timer = setTimeout(onFinish, TOTAL_DURATION_MS);

    return () => {
      clearTimeout(timer);
      sequence.stop();
    };
  }, [
    barContainerOpacity,
    barTranslateX,
    containerOpacity,
    containerScale,
    emblemOpacity,
    emblemScale,
    onFinish,
    ringOpacity,
    ringScale,
    taglineOpacity,
    taglineTranslateY,
    wordmarkOpacity,
    wordmarkTranslateX,
  ]);

  return (
    <Animated.View
      pointerEvents="auto"
      accessibilityLabel="KYRO launching"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 999,
        backgroundColor: "#000000",
        alignItems: "center",
        justifyContent: "center",
        opacity: containerOpacity,
        transform: [{ scale: containerScale }],
      }}
    >
      {/* Center Lockup */}
      <View className="items-center justify-center gap-7">
        {/* Horizontal [Shield]  KYRO */}
        <View className="flex-row items-center gap-4">
          <View
            style={{
              width: 58,
              height: 58,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Subtle expanding monochrome pulse ring */}
            <Animated.View
              pointerEvents="none"
              style={{
                position: "absolute",
                width: 58,
                height: 58,
                borderRadius: 29,
                borderWidth: 1,
                borderColor: "#FFFFFF",
                opacity: ringOpacity,
                transform: [{ scale: ringScale }],
              }}
            />

            <Animated.View
              style={{
                opacity: emblemOpacity,
                transform: [{ scale: emblemScale }],
              }}
            >
              <Image
                source={require("../../assets/kyro-emblem-white.png")}
                style={{ width: 58, height: 58 }}
                resizeMode="contain"
              />
            </Animated.View>
          </View>

          <Animated.Text
            style={{
              fontFamily: FONTS.headlineBold,
              fontSize: 36,
              lineHeight: 42,
              letterSpacing: 7,
              color: "#FFFFFF",
              opacity: wordmarkOpacity,
              transform: [{ translateX: wordmarkTranslateX }],
            }}
          >
            KYRO
          </Animated.Text>
        </View>

        {/* Minimal hairline progress bar */}
        <Animated.View
          style={{
            width: 148,
            height: 2,
            borderRadius: 1,
            backgroundColor: "rgba(255, 255, 255, 0.16)",
            overflow: "hidden",
            opacity: barContainerOpacity,
          }}
        >
          <Animated.View
            style={{
              width: "100%",
              height: "100%",
              backgroundColor: "#FFFFFF",
              transform: [{ translateX: barTranslateX }],
            }}
          />
        </Animated.View>

        {/* Tagline */}
        <Animated.Text
          style={{
            fontFamily: FONTS.bodyMedium,
            fontSize: 11,
            lineHeight: 14,
            letterSpacing: 3.4,
            color: "rgba(255, 255, 255, 0.56)",
            opacity: taglineOpacity,
            transform: [{ translateY: taglineTranslateY }],
          }}
        >
          MONEY, IN MOTION.
        </Animated.Text>
      </View>
    </Animated.View>
  );
}
