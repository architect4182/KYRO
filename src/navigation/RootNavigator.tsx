import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useMemo } from "react";
import { Easing } from "react-native";

import { ActionModal, FloatingTabBar, NewCardModal } from "../components";
import { COLORS } from "../constants/theme";
import { ActivityScreen } from "../screens/ActivityScreen";
import { CardDetailsScreen } from "../screens/CardDetailsScreen";
import { CardsScreen } from "../screens/CardsScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { useWalletStore } from "../store/useWalletStore";
import type { CardsStackParamList, RootTabParamList } from "../types/wallet";

const Tab = createBottomTabNavigator<RootTabParamList>();
const CardsStack = createNativeStackNavigator<CardsStackParamList>();

function CardsNavigator() {
  const theme = useWalletStore((s) => s.theme);
  const surfaceColor =
    theme === "dark" ? COLORS.darkSurface : COLORS.lightSurface;

  return (
    <CardsStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "ios_from_right",
        gestureEnabled: true,
        contentStyle: { backgroundColor: surfaceColor },
      }}
    >
      <CardsStack.Screen name="CardsList" component={CardsScreen} />
      <CardsStack.Screen name="CardDetails" component={CardDetailsScreen} />
    </CardsStack.Navigator>
  );
}

export function RootNavigator() {
  const theme = useWalletStore((s) => s.theme);
  const isDark = theme === "dark";
  const surfaceColor = isDark ? COLORS.darkSurface : COLORS.lightSurface;

  const activeModal = useWalletStore((s) => s.activeModal);
  const newCardModalVisible = useWalletStore((s) => s.newCardModalVisible);
  const user = useWalletStore((s) => s.user);
  const notifications = useWalletStore((s) => s.notifications);
  const closeModal = useWalletStore((s) => s.closeModal);
  const closeNewCardModal = useWalletStore((s) => s.closeNewCardModal);
  const issueVirtualCard = useWalletStore((s) => s.issueVirtualCard);
  const sendMoney = useWalletStore((s) => s.sendMoney);
  const addMoney = useWalletStore((s) => s.addMoney);
  const markNotificationsRead = useWalletStore((s) => s.markNotificationsRead);

  const navTheme = useMemo(
    () => ({
      ...(isDark ? DarkTheme : DefaultTheme),
      colors: {
        ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
        background: surfaceColor,
        card: surfaceColor,
      },
    }),
    [isDark, surfaceColor],
  );

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        tabBar={(props) => <FloatingTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          animation: "shift",
          transitionSpec: {
            animation: "timing",
            config: {
              duration: 220,
              easing: Easing.out(Easing.cubic),
            },
          },
          sceneStyle: { backgroundColor: surfaceColor },
        }}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Cards" component={CardsNavigator} />
        <Tab.Screen name="Activity" component={ActivityScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>

      <ActionModal
        visibleModal={activeModal}
        user={user}
        notifications={notifications}
        onClose={closeModal}
        onConfirmSend={sendMoney}
        onConfirmAddMoney={addMoney}
        onMarkNotificationsRead={markNotificationsRead}
      />

      <NewCardModal
        visible={newCardModalVisible}
        onClose={closeNewCardModal}
        onIssueCard={issueVirtualCard}
      />
    </NavigationContainer>
  );
}
