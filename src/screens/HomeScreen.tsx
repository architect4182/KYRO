import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { useCallback, useMemo } from "react";
import { Pressable, Text, View } from "react-native";

import {
  BalanceCard,
  QuickActions,
  SpendingOverview,
  TransactionList,
  VirtualCardDeck,
} from "../components";
import { ScreenShell } from "../components/ScreenShell";
import { FONTS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";
import { useWalletStore } from "../store/useWalletStore";
import type { RootTabParamList } from "../types/wallet";

type HomeScreenProps = BottomTabScreenProps<RootTabParamList, "Home">;

export function HomeScreen({ navigation }: HomeScreenProps) {
  const palette = useThemeColors();
  const user = useWalletStore((s) => s.user);
  const balance = useWalletStore((s) => s.balance);
  const balanceVisible = useWalletStore((s) => s.balanceVisible);
  const toggleBalanceVisibility = useWalletStore((s) => s.toggleBalanceVisibility);

  const cards = useWalletStore((s) => s.cards);
  const activeCardId = useWalletStore((s) => s.activeCardId);
  const setActiveCard = useWalletStore((s) => s.setActiveCard);
  const cycleActiveCard = useWalletStore((s) => s.cycleActiveCard);
  const toggleFreezeCard = useWalletStore((s) => s.toggleFreezeCard);
  const toggleCardDetails = useWalletStore((s) => s.toggleCardDetails);

  const openModal = useWalletStore((s) => s.openModal);
  const spending = useWalletStore((s) => s.spending);
  const transactions = useWalletStore((s) => s.transactions);

  const totalIncome = useMemo(
    () =>
      transactions
        .filter((tx) => tx.incoming)
        .reduce((sum, tx) => sum + tx.amount, 0),
    [transactions],
  );

  const handleRefresh = useCallback(
    () => new Promise<void>((resolve) => setTimeout(resolve, 700)),
    [],
  );

  return (
    <ScreenShell onRefresh={handleRefresh}>
      {/* Balance Overview (Open Frosted-Glass Hero) */}
      <BalanceCard
        balance={balance}
        balanceVisible={balanceVisible}
        growthPercent={user.monthlyGrowthPercent}
        income={totalIncome}
        spent={spending.totalSpent}
        onToggleVisibility={toggleBalanceVisibility}
      />

      {/* Virtual Card Stack */}
      <VirtualCardDeck
        cards={cards}
        activeCardId={activeCardId}
        onSelectCard={setActiveCard}
        onCycleCard={cycleActiveCard}
        onToggleFreeze={toggleFreezeCard}
        onToggleDetails={toggleCardDetails}
      />

      {/* Quick Actions */}
      <QuickActions onSelectAction={openModal} />

      {/* Spending Overview */}
      <SpendingOverview data={spending} />

      {/* Recent Transactions */}
      <View className="flex-col gap-3">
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
            Recent Transactions
          </Text>
          <Pressable
            onPress={() => navigation.navigate("Activity")}
            accessibilityRole="button"
            hitSlop={8}
          >
            <Text
              style={{
                fontFamily: FONTS.bodySemiBold,
                fontSize: 12,
                color: palette.accent,
              }}
            >
              See all
            </Text>
          </Pressable>
        </View>

        <TransactionList transactions={transactions} limit={4} />
      </View>
    </ScreenShell>
  );
}
