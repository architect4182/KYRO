import { ArrowDownLeft, ArrowUpRight, Calendar, Search, X } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

import { TransactionList, TransactionReceiptModal } from "../components";
import { ScreenShell } from "../components/ScreenShell";
import { COLORS, FONTS, SHADOWS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";
import { useWalletStore } from "../store/useWalletStore";
import type { ActivityFilter, Transaction } from "../types/wallet";
import { formatINR } from "../utils/format";

const FILTERS: { key: ActivityFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "expense", label: "Expenses" },
  { key: "income", label: "Income" },
  { key: "card", label: "Cards" },
];

export function ActivityScreen() {
  const palette = useThemeColors();
  const transactions = useWalletStore((s) => s.transactions);
  const spending = useWalletStore((s) => s.spending);
  const user = useWalletStore((s) => s.user);

  const [activeFilter, setActiveFilter] = useState<ActivityFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const moneyIn = useMemo(
    () =>
      transactions
        .filter((tx) => tx.incoming)
        .reduce((sum, tx) => sum + tx.amount, 0),
    [transactions],
  );

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      const matchesFilter =
        activeFilter === "all"
          ? true
          : activeFilter === "expense"
            ? !tx.incoming
            : activeFilter === "income"
              ? tx.incoming
              : tx.isCardPayment;

      const haystack =
        `${tx.merchant} ${tx.category} ${tx.paymentMethodFull}`.toLowerCase();
      const matchesQuery = query.length === 0 || haystack.includes(query);

      return matchesFilter && matchesQuery;
    });
  }, [activeFilter, searchQuery, transactions]);

  const groupedTransactions = useMemo(() => {
    const groups: { title: string; items: Transaction[] }[] = [];
    const indexByTitle = new Map<string, number>();

    for (const tx of filteredTransactions) {
      const existingIndex = indexByTitle.get(tx.dateGroup);
      if (existingIndex === undefined) {
        indexByTitle.set(tx.dateGroup, groups.length);
        groups.push({ title: tx.dateGroup, items: [tx] });
      } else {
        groups[existingIndex].items.push(tx);
      }
    }

    return groups;
  }, [filteredTransactions]);

  return (
    <ScreenShell>
      {/* Page Heading & Cashflow Summary */}
      <View className="flex-col gap-3">
        <View className="flex-row items-center justify-between gap-3">
          <Text
            style={{
              fontFamily: FONTS.headlineBold,
              fontSize: 20,
              lineHeight: 26,
              letterSpacing: -0.2,
              color: palette.text,
            }}
          >
            Activity
          </Text>

          <View
            className="flex-row items-center gap-1.5 rounded-full px-3 py-1.5"
            style={[
              {
                backgroundColor: palette.glassBg,
                borderWidth: 1,
                borderColor: palette.glassBorder,
              },
              SHADOWS.glass,
            ]}
          >
            <Calendar size={12} color={palette.accent} strokeWidth={2.2} />
            <Text
              style={{
                fontFamily: FONTS.bodyMedium,
                fontSize: 12,
                lineHeight: 14,
                color: palette.text,
              }}
            >
              {spending.month.slice(0, 3)} 2026
            </Text>
          </View>
        </View>

        {/* Money In / Money Out */}
        <View className="flex-row gap-3">
          <View
            className="flex-1 rounded-3xl p-4 gap-1.5"
            style={[
              {
                backgroundColor: palette.glassBg,
                borderWidth: 1,
                borderColor: palette.glassBorder,
              },
              SHADOWS.glass,
            ]}
          >
            <View className="flex-row items-center justify-between">
              <Text
                style={{
                  fontFamily: FONTS.bodySemiBold,
                  fontSize: 12,
                  color: palette.textMuted,
                }}
              >
                Money In
              </Text>
              <View
                className="items-center justify-center rounded-full"
                style={{
                  width: 28,
                  height: 28,
                  backgroundColor: palette.isDark
                    ? "rgba(209, 250, 229, 0.18)"
                    : COLORS.successContainer,
                }}
              >
                <ArrowDownLeft
                  size={14}
                  color={palette.positiveText}
                  strokeWidth={2.4}
                />
              </View>
            </View>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{
                fontFamily: FONTS.headlineBold,
                fontSize: 20,
                lineHeight: 26,
                color: palette.positiveText,
                fontVariant: ["tabular-nums"],
              }}
            >
              {formatINR(moneyIn)}
            </Text>
            <Text
              style={{
                fontFamily: FONTS.bodyRegular,
                fontSize: 12,
                color: palette.textMuted,
                fontVariant: ["tabular-nums"],
              }}
            >
              +{user.monthlyGrowthPercent.toFixed(1)}% vs Nov
            </Text>
          </View>

          <View
            className="flex-1 rounded-3xl p-4 gap-1.5"
            style={[
              {
                backgroundColor: palette.glassBg,
                borderWidth: 1,
                borderColor: palette.glassBorder,
              },
              SHADOWS.glass,
            ]}
          >
            <View className="flex-row items-center justify-between">
              <Text
                style={{
                  fontFamily: FONTS.bodySemiBold,
                  fontSize: 12,
                  color: palette.textMuted,
                }}
              >
                Money Out
              </Text>
              <View
                className="items-center justify-center rounded-full"
                style={{
                  width: 28,
                  height: 28,
                  backgroundColor: palette.iconBoxAccentBg,
                }}
              >
                <ArrowUpRight
                  size={14}
                  color={palette.iconBoxAccentFg}
                  strokeWidth={2.4}
                />
              </View>
            </View>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{
                fontFamily: FONTS.headlineBold,
                fontSize: 20,
                lineHeight: 26,
                color: palette.text,
                fontVariant: ["tabular-nums"],
              }}
            >
              {formatINR(spending.totalSpent)}
            </Text>
            <Text
              style={{
                fontFamily: FONTS.bodyRegular,
                fontSize: 12,
                color: palette.textMuted,
                fontVariant: ["tabular-nums"],
              }}
            >
              {transactions.length} transactions
            </Text>
          </View>
        </View>
      </View>

      {/* Search & Filter Pills */}
      <View className="flex-col gap-3">
        <View
          className="flex-row items-center rounded-full px-3.5"
          style={[
            {
              height: 44,
              backgroundColor: palette.glassBg,
              borderWidth: 1,
              borderColor: palette.glassBorder,
              gap: 8,
            },
            SHADOWS.glass,
          ]}
        >
          <Search size={18} color={palette.textMuted} strokeWidth={2} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search merchant or category"
            placeholderTextColor={palette.textMuted}
            accessibilityLabel="Search merchant or category"
            returnKeyType="search"
            style={{
              flex: 1,
              fontFamily: FONTS.bodyRegular,
              fontSize: 14,
              color: palette.text,
              paddingVertical: 0,
            }}
          />
          {searchQuery.length > 0 ? (
            <Pressable
              onPress={() => setSearchQuery("")}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              hitSlop={8}
            >
              <X size={16} color={palette.textMuted} strokeWidth={2.2} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingBottom: 2 }}
        >
          {FILTERS.map(({ key, label }) => {
            const isActive = activeFilter === key;
            return (
              <Pressable
                key={key}
                onPress={() => setActiveFilter(key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                className="rounded-full px-4 py-1.5 active:scale-95"
                style={{
                  backgroundColor: isActive
                    ? palette.chipActiveBg
                    : palette.chipInactiveBg,
                  borderWidth: isActive ? 0 : 1,
                  borderColor: palette.chipInactiveBorder,
                }}
              >
                <Text
                  style={{
                    fontFamily: FONTS.bodySemiBold,
                    fontSize: 12,
                    lineHeight: 16,
                    color: isActive ? palette.chipActiveFg : palette.textMuted,
                  }}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Grouped Transaction Feed */}
      <View className="flex-col gap-4">
        {groupedTransactions.length > 0 ? (
          groupedTransactions.map((group) => (
            <View key={group.title} className="flex-col gap-2">
              <Text
                style={{
                  fontFamily: FONTS.bodySemiBold,
                  fontSize: 12,
                  lineHeight: 16,
                  letterSpacing: 0.8,
                  color: palette.textMuted,
                  textTransform: "uppercase",
                  paddingHorizontal: 4,
                }}
              >
                {group.title}
              </Text>

              <TransactionList
                transactions={group.items}
                showPaymentMethod
                showMinusSign
                onPressItem={setSelectedTx}
              />
            </View>
          ))
        ) : (
          <View className="items-center justify-center py-10">
            <Text
              style={{
                fontFamily: FONTS.bodyRegular,
                fontSize: 14,
                color: palette.textMuted,
              }}
            >
              No matching transactions found.
            </Text>
          </View>
        )}
      </View>

      <TransactionReceiptModal
        transaction={selectedTx}
        onClose={() => setSelectedTx(null)}
      />
    </ScreenShell>
  );
}
