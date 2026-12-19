import { LinearGradient } from "expo-linear-gradient";
import {
  BadgeCheck,
  BellRing,
  Check,
  ChevronRight,
  Copy,
  Fingerprint,
  Headphones,
  IdCard,
  Landmark,
  LogOut,
  Moon,
  PlaneTakeoff,
  SlidersHorizontal,
  Sun,
} from "lucide-react-native";
import { useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";

import { ToggleSwitch } from "../components";
import { ScreenShell } from "../components/ScreenShell";
import { COLORS, FONTS, SHADOWS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";
import { useWalletStore } from "../store/useWalletStore";
import type { ProfilePreferenceKey } from "../types/wallet";
import { formatINR } from "../utils/format";

interface PreferenceRowConfig {
  key: ProfilePreferenceKey;
  title: string;
  subtitle: string;
  Icon: typeof Fingerprint;
}

const PREFERENCE_ROWS: PreferenceRowConfig[] = [
  {
    key: "biometrics",
    title: "Biometric Sign-In",
    subtitle: "Face ID & passkey enabled",
    Icon: Fingerprint,
  },
  {
    key: "spendAlerts",
    title: "Instant Spend Alerts",
    subtitle: "Notify on every card swipe",
    Icon: BellRing,
  },
  {
    key: "travelCurrency",
    title: "Travel Currency Mode",
    subtitle: "Show local rates automatically",
    Icon: PlaneTakeoff,
  },
];

export function ProfileScreen() {
  const palette = useThemeColors();
  const theme = useWalletStore((s) => s.theme);
  const toggleTheme = useWalletStore((s) => s.toggleTheme);
  const user = useWalletStore((s) => s.user);
  const spending = useWalletStore((s) => s.spending);
  const preferences = useWalletStore((s) => s.preferences);
  const togglePreference = useWalletStore((s) => s.togglePreference);

  const [copiedUpi, setCopiedUpi] = useState(false);

  const handleCopyUpi = () => {
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 1500);
  };

  const handleDemoAction = (title: string, message: string) => {
    Alert.alert(title, message, [{ text: "OK" }]);
  };

  const accountRows = [
    {
      title: "Personal Details",
      subtitle: `${user.email} · ${user.phoneMasked}`,
      accent: true,
      Icon: IdCard,
      onPress: () =>
        handleDemoAction(
          "Personal Details",
          `${user.fullName}\n${user.email}\n${user.phoneMasked}`,
        ),
    },
    {
      title: "Linked Bank & UPI",
      subtitle: user.primaryBankLabel,
      accent: false,
      Icon: Landmark,
      onPress: () =>
        handleDemoAction(
          "Linked Bank & UPI",
          `${user.primaryBankLabel}\nUPI: ${user.upiId}`,
        ),
    },
    {
      title: "Monthly Budget",
      subtitle: `${formatINR(spending.budgetLimit)} limit · Alerts at 80%`,
      accent: false,
      Icon: SlidersHorizontal,
      onPress: () =>
        handleDemoAction(
          "Monthly Budget",
          `${formatINR(spending.totalSpent)} spent of ${formatINR(spending.budgetLimit)} this month.`,
        ),
    },
  ];

  return (
    <ScreenShell showAvatar={false}>
      {/* 2. Profile Identity Hero */}
      <View className="items-center gap-3 pt-1">
        <View style={{ position: "relative" }}>
          <View
            style={[
              {
                width: 80,
                height: 80,
                borderRadius: 40,
                overflow: "hidden",
                borderWidth: 4,
                borderColor: palette.isDark
                  ? COLORS.darkSurfaceContainerHigh
                  : COLORS.lightSurfaceBright,
              },
              SHADOWS.card,
            ]}
          >
            <LinearGradient
              colors={
                palette.isDark
                  ? ["#18181B", "#4A3D7C"]
                  : [COLORS.midnightNavy, COLORS.lightSecondary]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
            >
              <Text
                style={{
                  fontFamily: FONTS.headlineBold,
                  fontSize: 26,
                  color: COLORS.onMidnight,
                  letterSpacing: 0.8,
                }}
              >
                {user.initials}
              </Text>
            </LinearGradient>
          </View>

          <View
            accessibilityLabel="KYC Verified"
            style={[
              {
                position: "absolute",
                bottom: -2,
                right: -2,
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: COLORS.successContainer,
                borderWidth: 2,
                borderColor: palette.isDark
                  ? COLORS.darkSurface
                  : COLORS.lightSurfaceBright,
                alignItems: "center",
                justifyContent: "center",
              },
              SHADOWS.glass,
            ]}
          >
            <BadgeCheck
              size={15}
              color={COLORS.onSuccessContainer}
              strokeWidth={2.4}
            />
          </View>
        </View>

        <View className="items-center gap-0.5">
          <Text
            style={{
              fontFamily: FONTS.headlineBold,
              fontSize: 24,
              lineHeight: 30,
              letterSpacing: -0.3,
              color: palette.text,
            }}
          >
            {user.fullName}
          </Text>
          <Text
            style={{
              fontFamily: FONTS.bodyRegular,
              fontSize: 14,
              lineHeight: 20,
              color: palette.textMuted,
            }}
          >
            {user.handle} · {user.tier}
          </Text>
        </View>

        <View className="flex-row flex-wrap items-center justify-center gap-2">
          <Pressable
            onPress={handleCopyUpi}
            accessibilityRole="button"
            accessibilityLabel="Copy UPI ID"
            className="flex-row items-center gap-1.5 rounded-full px-3 py-1.5 active:scale-95"
            style={[
              {
                backgroundColor: palette.glassBg,
                borderWidth: 1,
                borderColor: palette.glassBorder,
              },
              SHADOWS.glass,
            ]}
          >
            <Text
              style={{
                fontFamily: FONTS.monoMedium,
                fontSize: 12,
                letterSpacing: 0.4,
                color: palette.text,
              }}
            >
              {user.upiId}
            </Text>
            {copiedUpi ? (
              <Check size={13} color={palette.positiveText} strokeWidth={2.5} />
            ) : (
              <Copy size={13} color={palette.accent} strokeWidth={2.1} />
            )}
          </Pressable>

          <View
            className="rounded-full px-3 py-1.5"
            style={{ backgroundColor: palette.activePillBg }}
          >
            <Text
              style={{
                fontFamily: FONTS.monoMedium,
                fontSize: 12,
                letterSpacing: 0.5,
                color: palette.activePillFg,
                fontVariant: ["tabular-nums"],
              }}
            >
              ID: {user.memberId}
            </Text>
          </View>
        </View>
      </View>

      {/* 3. Account & Wallet */}
      <View className="flex-col gap-2">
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
          Account & Wallet
        </Text>

        <View
          className="rounded-xl overflow-hidden"
          style={[
            {
              backgroundColor: palette.glassBg,
              borderWidth: 1,
              borderColor: palette.glassBorder,
            },
            SHADOWS.glass,
          ]}
        >
          {accountRows.map(({ title, subtitle, accent, Icon, onPress }, index) => (
            <Pressable
              key={title}
              onPress={onPress}
              accessibilityRole="button"
              className="flex-row items-center justify-between gap-3 px-4 py-3"
              style={({ pressed }) => [
                index < accountRows.length - 1
                  ? {
                      borderBottomWidth: 1,
                      borderBottomColor: palette.divider,
                    }
                  : undefined,
                pressed ? { backgroundColor: palette.rowHover } : undefined,
              ]}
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
                      fontVariant: ["tabular-nums"],
                    }}
                  >
                    {subtitle}
                  </Text>
                </View>
              </View>
              <ChevronRight size={16} color={palette.textMuted} strokeWidth={2} />
            </Pressable>
          ))}
        </View>
      </View>

      {/* 4. Security & Preferences */}
      <View className="flex-col gap-2">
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
          Security & Preferences
        </Text>

        <View
          className="rounded-xl overflow-hidden"
          style={[
            {
              backgroundColor: palette.glassBg,
              borderWidth: 1,
              borderColor: palette.glassBorder,
            },
            SHADOWS.glass,
          ]}
        >
          {/* Dark Mode Toggle */}
          <View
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
                  backgroundColor: palette.iconBoxAccentBg,
                }}
              >
                {theme === "dark" ? (
                  <Moon size={18} color={palette.iconBoxAccentFg} strokeWidth={2} />
                ) : (
                  <Sun size={18} color={palette.iconBoxAccentFg} strokeWidth={2} />
                )}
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
                  Dark Mode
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
                  {theme === "dark"
                    ? "Default midnight glass theme"
                    : "Light glass theme enabled"}
                </Text>
              </View>
            </View>

            <ToggleSwitch
              value={theme === "dark"}
              onValueChange={toggleTheme}
              accessibilityLabel="Dark Mode"
            />
          </View>

          {PREFERENCE_ROWS.map(({ key, title, subtitle, Icon }, index) => (
            <View
              key={key}
              className="flex-row items-center justify-between gap-3 px-4 py-3"
              style={
                index < PREFERENCE_ROWS.length - 1
                  ? {
                      borderBottomWidth: 1,
                      borderBottomColor: palette.divider,
                    }
                  : undefined
              }
            >
              <View className="flex-row items-center gap-3 flex-1 min-w-0">
                <View
                  className="items-center justify-center rounded-xl shrink-0"
                  style={{
                    width: 40,
                    height: 40,
                    backgroundColor: palette.iconBoxBg,
                  }}
                >
                  <Icon size={18} color={palette.text} strokeWidth={2} />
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
                value={preferences[key]}
                onValueChange={() => togglePreference(key)}
                accessibilityLabel={title}
              />
            </View>
          ))}
        </View>
      </View>

      {/* 5. Support & Sign Out */}
      <View className="flex-col gap-3">
        <Pressable
          onPress={() =>
            handleDemoAction(
              "24/7 Reserve Concierge",
              "Priority chat & dispute support is available in the full KYRO app.",
            )
          }
          accessibilityRole="button"
          className="flex-row items-center justify-between gap-3 rounded-xl px-4 py-3"
          style={({ pressed }) => [
            {
              backgroundColor: pressed ? palette.rowHover : palette.glassBg,
              borderWidth: 1,
              borderColor: palette.glassBorder,
            },
            SHADOWS.glass,
          ]}
        >
          <View className="flex-row items-center gap-3 flex-1 min-w-0">
            <View
              className="items-center justify-center rounded-xl shrink-0"
              style={{
                width: 40,
                height: 40,
                backgroundColor: palette.iconBoxBg,
              }}
            >
              <Headphones size={18} color={palette.text} strokeWidth={2} />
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
                24/7 Reserve Concierge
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
                Priority chat & dispute support
              </Text>
            </View>
          </View>
          <ChevronRight size={16} color={palette.textMuted} strokeWidth={2} />
        </Pressable>

        <Pressable
          onPress={() =>
            handleDemoAction(
              "Sign Out",
              "This is a frontend-only portfolio demo — your session stays active.",
            )
          }
          accessibilityRole="button"
          className="flex-row items-center justify-center gap-2 rounded-xl py-3.5 active:scale-[0.99]"
          style={[
            {
              backgroundColor: palette.glassBg,
              borderWidth: 1,
              borderColor: palette.glassBorder,
            },
            SHADOWS.glass,
          ]}
        >
          <LogOut size={16} color={palette.textMuted} strokeWidth={2} />
          <Text
            style={{
              fontFamily: FONTS.bodySemiBold,
              fontSize: 14,
              color: palette.textMuted,
            }}
          >
            Sign Out
          </Text>
        </Pressable>
      </View>
    </ScreenShell>
  );
}
