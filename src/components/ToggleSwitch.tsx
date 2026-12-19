import { useEffect, useRef } from "react";
import { Animated, Pressable } from "react-native";

import { useThemeColors } from "../hooks/useThemeColors";

interface ToggleSwitchProps {
  value: boolean;
  onValueChange: () => void;
  accessibilityLabel: string;
}

export function ToggleSwitch({
  value,
  onValueChange,
  accessibilityLabel,
}: ToggleSwitchProps) {
  const palette = useThemeColors();
  const translateX = useRef(new Animated.Value(value ? 20 : 0)).current;

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: value ? 20 : 0,
      duration: 150,
      useNativeDriver: true,
    }).start();
  }, [translateX, value]);

  return (
    <Pressable
      onPress={onValueChange}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
      style={{
        width: 48,
        height: 28,
        borderRadius: 999,
        padding: 2,
        backgroundColor: value ? palette.switchOnTrack : palette.switchOffTrack,
        justifyContent: "center",
      }}
    >
      <Animated.View
        style={{
          width: 24,
          height: 24,
          borderRadius: 12,
          backgroundColor: value ? palette.switchOnThumb : palette.switchOffThumb,
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.16,
          shadowRadius: 2,
          elevation: 2,
          transform: [{ translateX }],
        }}
      />
    </Pressable>
  );
}
