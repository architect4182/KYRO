import "./global.css";

import {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
} from "@expo-google-fonts/instrument-sans";
import {
  Mulish_600SemiBold,
  Mulish_700Bold,
  useFonts,
} from "@expo-google-fonts/mulish";
import { SourceCodePro_500Medium } from "@expo-google-fonts/source-code-pro";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { LaunchScreen } from "./src/components";
import { WebPhonePreview } from "./src/components/WebPhonePreview";
import { COLORS } from "./src/constants/theme";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { useWalletStore } from "./src/store/useWalletStore";

export default function App() {
  const theme = useWalletStore((s) => s.theme);
  const isDark = theme === "dark";
  const [showLaunch, setShowLaunch] = useState(true);

  const handleLaunchFinish = useCallback(() => {
    setShowLaunch(false);
  }, []);

  const [fontsLoaded] = useFonts({
    Mulish_600SemiBold,
    Mulish_700Bold,
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
    SourceCodePro_500Medium,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: "#000000" }}>
        <StatusBar style="light" />
      </View>
    );
  }

  return (
    <WebPhonePreview>
      <GestureHandlerRootView
        style={{ flex: 1, backgroundColor: isDark ? COLORS.darkSurface : COLORS.lightSurface }}
      >
        <SafeAreaProvider>
          <StatusBar style={showLaunch || isDark ? "light" : "dark"} />
          <RootNavigator />
          {showLaunch ? <LaunchScreen onFinish={handleLaunchFinish} /> : null}
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </WebPhonePreview>
  );
}
