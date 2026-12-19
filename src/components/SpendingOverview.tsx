import { useMemo, useState } from "react";
import { type LayoutChangeEvent, Pressable, Text, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  Stop,
} from "react-native-svg";

import { COLORS, FONTS, SHADOWS } from "../constants/theme";
import { useThemeColors } from "../hooks/useThemeColors";
import type { SpendingOverviewData, SpendingTrendPoint } from "../types/wallet";
import { formatCompactINR, formatINR } from "../utils/format";

type GraphMode = "ring" | "trend";

interface SpendingOverviewProps {
  data: SpendingOverviewData;
}

const RING_SIZE = 132;
const RING_STROKE = 14;
const RING_ACTIVE_STROKE = 17;
const RING_RADIUS = (RING_SIZE - RING_ACTIVE_STROKE) / 2;
const RING_CENTER = RING_SIZE / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
// Account for rounded stroke caps (strokeWidth / 2 on each end) so adjacent arcs keep a clean 3–4px gap.
const SLICE_GAP = 18;

const TREND_HEIGHT = 132;
const TREND_PAD_TOP = 18;
const TREND_PAD_BOTTOM = 16;
const TREND_PAD_X = 14;

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const controlX = ((curr.x + next.x) / 2).toFixed(2);
    path += ` C ${controlX} ${curr.y.toFixed(2)}, ${controlX} ${next.y.toFixed(2)}, ${next.x.toFixed(2)} ${next.y.toFixed(2)}`;
  }
  return path;
}

export function SpendingOverview({ data }: SpendingOverviewProps) {
  const palette = useThemeColors();
  const [mode, setMode] = useState<GraphMode>("ring");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [trendWidth, setTrendWidth] = useState(310);

  const safeBudget = Math.max(data.budgetLimit, 1);
  const safeTotal = Math.max(data.totalSpent, 1);
  const usedPercent = Math.min(100, Math.round((data.totalSpent / safeBudget) * 100));
  const remaining = data.budgetLimit - data.totalSpent;
  const isNearLimit = usedPercent >= 85;
  const isOverBudget = remaining < 0;

  const selectedCategory =
    data.categories.find((c) => c.id === selectedCategoryId) ?? null;

  // Build ring slice arc offsets proportioned against the monthly budget
  const slices = useMemo(() => {
    const denominator = Math.max(data.budgetLimit, data.totalSpent, 1);
    let cursor = 0;

    return data.categories.map((category) => {
      const rawLength = (category.amount / denominator) * RING_CIRCUMFERENCE;
      const drawLength = Math.max(2, rawLength - SLICE_GAP);
      const startOffset = cursor + SLICE_GAP / 2;
      cursor += rawLength;
      return {
        category,
        drawLength,
        startOffset,
        shareOfSpend: Math.round((category.amount / safeTotal) * 100),
      };
    });
  }, [data.budgetLimit, data.categories, data.totalSpent, safeTotal]);

  // Keep weekly trend synced with live wallet spends (delta applied to latest week)
  const trendPoints = useMemo<SpendingTrendPoint[]>(() => {
    const base = data.weeklyTrend?.length
      ? data.weeklyTrend
      : [
          {
            id: "w1",
            label: "W1",
            range: `${data.month.slice(0, 3)} 1–7`,
            amount: Math.round(data.totalSpent * 0.22),
          },
          {
            id: "w2",
            label: "W2",
            range: `${data.month.slice(0, 3)} 8–14`,
            amount: Math.round(data.totalSpent * 0.28),
          },
          {
            id: "w3",
            label: "W3",
            range: `${data.month.slice(0, 3)} 15–21`,
            amount: Math.round(data.totalSpent * 0.31),
          },
          {
            id: "w4",
            label: "W4",
            range: `${data.month.slice(0, 3)} 22–28`,
            amount: Math.max(
              0,
              data.totalSpent -
                Math.round(data.totalSpent * 0.22) -
                Math.round(data.totalSpent * 0.28) -
                Math.round(data.totalSpent * 0.31),
            ),
          },
        ];

    const baseSum = base.reduce((sum, pt) => sum + pt.amount, 0);
    const delta = data.totalSpent - baseSum;
    if (delta === 0) return base;

    return base.map((pt, idx) =>
      idx === base.length - 1
        ? { ...pt, amount: Math.max(0, pt.amount + delta) }
        : pt,
    );
  }, [data.month, data.totalSpent, data.weeklyTrend]);

  const [selectedWeekId, setSelectedWeekId] = useState<string>(
    () => trendPoints.reduce((max, pt) => (pt.amount > max.amount ? pt : max), trendPoints[0]).id,
  );
  const activeWeek =
    trendPoints.find((pt) => pt.id === selectedWeekId) ?? trendPoints[trendPoints.length - 1];

  const weeklyPace = Math.round(data.budgetLimit / Math.max(trendPoints.length, 1));
  const chartMax = Math.max(
    weeklyPace * 1.15,
    ...trendPoints.map((pt) => pt.amount * 1.12),
    1000,
  );

  const usableHeight = TREND_HEIGHT - TREND_PAD_TOP - TREND_PAD_BOTTOM;
  const usableWidth = Math.max(100, trendWidth - TREND_PAD_X * 2);
  const baselineY = TREND_HEIGHT - TREND_PAD_BOTTOM;
  const paceY = baselineY - (weeklyPace / chartMax) * usableHeight;

  const coords = useMemo(
    () =>
      trendPoints.map((pt, index) => {
        const x =
          trendPoints.length > 1
            ? TREND_PAD_X + (index / (trendPoints.length - 1)) * usableWidth
            : TREND_PAD_X + usableWidth / 2;
        const y = baselineY - (pt.amount / chartMax) * usableHeight;
        return { ...pt, x, y };
      }),
    [baselineY, chartMax, trendPoints, usableHeight, usableWidth],
  );

  const linePath = useMemo(() => buildSmoothPath(coords), [coords]);
  const areaPath = useMemo(() => {
    if (coords.length === 0) return "";
    const first = coords[0];
    const last = coords[coords.length - 1];
    return `${linePath} L ${last.x.toFixed(2)} ${baselineY.toFixed(2)} L ${first.x.toFixed(2)} ${baselineY.toFixed(2)} Z`;
  }, [baselineY, coords, linePath]);

  const activeCoord = coords.find((c) => c.id === activeWeek.id) ?? coords[coords.length - 1];
  const strokeAccent = palette.isDark ? COLORS.softLavender : COLORS.midnightNavy;
  const trackColor = palette.isDark ? "#202026" : palette.segmentTrack;
  const statusAccent = isOverBudget
    ? palette.isDark
      ? "#FFB4AB"
      : "#BA1A1A"
    : isNearLimit
      ? COLORS.warning
      : palette.progressFill;

  const handleTrendLayout = (event: LayoutChangeEvent) => {
    const nextWidth = Math.floor(event.nativeEvent.layout.width);
    if (nextWidth > 0 && nextWidth !== trendWidth) {
      setTrendWidth(nextWidth);
    }
  };

  return (
    <View
      className="rounded-xl p-4"
      style={[
        {
          backgroundColor: palette.glassBg,
          borderWidth: 1,
          borderColor: palette.glassBorder,
        },
        SHADOWS.glass,
      ]}
    >
      {/* Header + Segmented View Switcher */}
      <View className="flex-row items-center justify-between gap-2 mb-4">
        <View className="flex-1 min-w-0">
          <Text
            style={{
              fontFamily: FONTS.headlineBold,
              fontSize: 17,
              lineHeight: 22,
              letterSpacing: -0.1,
              color: palette.text,
            }}
          >
            Spending Overview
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
            {data.month} · {usedPercent}% of {formatCompactINR(data.budgetLimit)} limit
          </Text>
        </View>

        <View
          accessibilityRole="tablist"
          className="flex-row rounded-full p-0.5 shrink-0"
          style={{
            backgroundColor: palette.surfaceSubtle,
            borderWidth: 1,
            borderColor: palette.divider,
          }}
        >
          {(["ring", "trend"] as GraphMode[]).map((tab) => {
            const active = mode === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => setMode(tab)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                className="rounded-full px-3 py-1"
                style={{
                  backgroundColor: active ? palette.primaryBg : "transparent",
                }}
              >
                <Text
                  style={{
                    fontFamily: active ? FONTS.bodySemiBold : FONTS.bodyMedium,
                    fontSize: 11,
                    lineHeight: 14,
                    color: active ? palette.primaryFg : palette.textMuted,
                  }}
                >
                  {tab === "ring" ? "Ring" : "Trend"}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {mode === "ring" ? (
        /* Interactive Category Donut Ring + Legend */
        <View className="flex-row items-center gap-4 mb-4">
          <View
            accessibilityRole="progressbar"
            accessibilityLabel={`Monthly spending progress: ${usedPercent}% of budget used`}
            accessibilityValue={{ min: 0, max: 100, now: usedPercent }}
            style={{
              width: RING_SIZE,
              height: RING_SIZE,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Svg width={RING_SIZE} height={RING_SIZE}>
              <G rotation={-90} origin={`${RING_CENTER}, ${RING_CENTER}`}>
                {/* Remaining Budget Track */}
                <Circle
                  cx={RING_CENTER}
                  cy={RING_CENTER}
                  r={RING_RADIUS}
                  stroke={trackColor}
                  strokeWidth={RING_STROKE}
                  fill="none"
                />

                {slices.map(({ category, drawLength, startOffset }) => {
                  const isSelected = selectedCategoryId === category.id;
                  const dimmed = selectedCategoryId !== null && !isSelected;
                  return (
                    <Circle
                      key={category.id}
                      cx={RING_CENTER}
                      cy={RING_CENTER}
                      r={RING_RADIUS}
                      stroke={palette.segments[category.colorKey]}
                      strokeWidth={isSelected ? RING_ACTIVE_STROKE : RING_STROKE}
                      strokeLinecap="round"
                      strokeDasharray={`${drawLength} ${RING_CIRCUMFERENCE}`}
                      strokeDashoffset={-startOffset}
                      strokeOpacity={dimmed ? 0.25 : 1}
                      fill="none"
                      onPress={() =>
                        setSelectedCategoryId((curr) =>
                          curr === category.id ? null : category.id,
                        )
                      }
                    />
                  );
                })}
              </G>
            </Svg>

            {/* Center Readout */}
            <Pressable
              onPress={() => setSelectedCategoryId(null)}
              accessibilityRole="button"
              accessibilityLabel="Reset selected category"
              style={{
                position: "absolute",
                width: RING_SIZE - 42,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 10,
                  lineHeight: 13,
                  letterSpacing: 0.4,
                  textTransform: "uppercase",
                  color: palette.textMuted,
                }}
              >
                {selectedCategory ? selectedCategory.name : "Total"}
              </Text>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{
                  fontFamily: FONTS.headlineBold,
                  fontSize: 16,
                  lineHeight: 20,
                  color: palette.text,
                  fontVariant: ["tabular-nums"],
                  marginTop: 1,
                }}
              >
                {formatINR(
                  selectedCategory ? selectedCategory.amount : data.totalSpent,
                )}
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 10,
                  lineHeight: 13,
                  color: selectedCategory ? palette.accent : palette.textMuted,
                  fontVariant: ["tabular-nums"],
                  marginTop: 1,
                }}
              >
                {selectedCategory
                  ? `${Math.round((selectedCategory.amount / safeTotal) * 100)}% of spend`
                  : `${usedPercent}% used`}
              </Text>
            </Pressable>
          </View>

          {/* Interactive Stacked Category Legend */}
          <View className="flex-1 min-w-0 gap-1.5">
            {slices.map(({ category, shareOfSpend }) => {
              const isSelected = selectedCategoryId === category.id;
              return (
                <Pressable
                  key={category.id}
                  onPress={() =>
                    setSelectedCategoryId((curr) =>
                      curr === category.id ? null : category.id,
                    )
                  }
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  className="flex-row items-center justify-between rounded-xl px-2.5 py-1.5 active:opacity-80"
                  style={{
                    backgroundColor: isSelected
                      ? palette.surfaceSubtle
                      : "transparent",
                    borderWidth: 1,
                    borderColor: isSelected ? palette.divider : "transparent",
                  }}
                >
                  <View className="flex-row items-center gap-2 flex-1 min-w-0 pr-1">
                    <View
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: 4.5,
                        backgroundColor: palette.segments[category.colorKey],
                      }}
                    />
                    <View className="flex-1 min-w-0">
                      <Text
                        numberOfLines={1}
                        style={{
                          fontFamily: isSelected
                            ? FONTS.bodySemiBold
                            : FONTS.bodyMedium,
                          fontSize: 12,
                          lineHeight: 15,
                          color: palette.text,
                        }}
                      >
                        {category.name}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={{
                          fontFamily: FONTS.bodyRegular,
                          fontSize: 10,
                          lineHeight: 13,
                          color: palette.textMuted,
                          fontVariant: ["tabular-nums"],
                        }}
                      >
                        {shareOfSpend}% share
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={{
                      fontFamily: FONTS.bodySemiBold,
                      fontSize: 12,
                      color: palette.text,
                      fontVariant: ["tabular-nums"],
                    }}
                  >
                    {formatINR(category.amount)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : (
        /* Interactive Weekly Spending Trend Area Chart */
        <View className="flex-col mb-4">
          <View className="flex-row items-baseline justify-between mb-1">
            <View className="flex-row items-center gap-2">
              <Text
                style={{
                  fontFamily: FONTS.headlineBold,
                  fontSize: 20,
                  lineHeight: 24,
                  color: palette.text,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {formatINR(activeWeek.amount)}
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.bodyMedium,
                  fontSize: 12,
                  color: palette.textMuted,
                }}
              >
                {activeWeek.range}
              </Text>
            </View>

            <Text
              style={{
                fontFamily: FONTS.bodyMedium,
                fontSize: 11,
                color: palette.textMuted,
                fontVariant: ["tabular-nums"],
              }}
            >
              Pace {formatCompactINR(weeklyPace)}/wk
            </Text>
          </View>

          <View onLayout={handleTrendLayout} style={{ width: "100%" }}>
            <Svg width={trendWidth} height={TREND_HEIGHT}>
              <Defs>
                <SvgLinearGradient id="spendAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <Stop
                    offset="0%"
                    stopColor={strokeAccent}
                    stopOpacity={palette.isDark ? 0.34 : 0.22}
                  />
                  <Stop offset="100%" stopColor={strokeAccent} stopOpacity={0.01} />
                </SvgLinearGradient>
              </Defs>

              {/* Dashed weekly budget pace guideline */}
              <Line
                x1={TREND_PAD_X}
                x2={trendWidth - TREND_PAD_X}
                y1={paceY}
                y2={paceY}
                stroke={palette.textMuted}
                strokeOpacity={0.35}
                strokeWidth={1}
                strokeDasharray="4 4"
              />

              {/* Vertical guide for selected week */}
              {activeCoord ? (
                <Line
                  x1={activeCoord.x}
                  x2={activeCoord.x}
                  y1={activeCoord.y}
                  y2={baselineY}
                  stroke={strokeAccent}
                  strokeOpacity={0.4}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
              ) : null}

              {/* Smooth gradient area */}
              <Path d={areaPath} fill="url(#spendAreaGrad)" />

              {/* Crisp bezier trend line */}
              <Path
                d={linePath}
                fill="none"
                stroke={strokeAccent}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Data point nodes */}
              {coords.map((pt) => {
                const isSelected = pt.id === activeWeek.id;
                return (
                  <G key={pt.id}>
                    {isSelected ? (
                      <Circle
                        cx={pt.x}
                        cy={pt.y}
                        r={10}
                        fill={strokeAccent}
                        fillOpacity={palette.isDark ? 0.22 : 0.14}
                      />
                    ) : null}
                    <Circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 5 : 3.5}
                      fill={
                        isSelected
                          ? palette.isDark
                            ? "#FFFFFF"
                            : strokeAccent
                          : palette.isDark
                            ? "#18181B"
                            : "#FFFFFF"
                      }
                      stroke={strokeAccent}
                      strokeWidth={isSelected ? 2.5 : 2}
                    />
                    <Circle
                      cx={pt.x}
                      cy={pt.y}
                      r={20}
                      fill="transparent"
                      onPress={() => setSelectedWeekId(pt.id)}
                    />
                  </G>
                );
              })}
            </Svg>

            {/* Interactive Week Selector Pills */}
            <View className="flex-row items-center justify-between mt-1">
              {trendPoints.map((pt) => {
                const isSelected = pt.id === activeWeek.id;
                return (
                  <Pressable
                    key={pt.id}
                    onPress={() => setSelectedWeekId(pt.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`${pt.label}: ${formatINR(pt.amount)}`}
                    className="flex-1 items-center rounded-full py-1"
                    style={{
                      backgroundColor: isSelected
                        ? palette.surfaceSubtle
                        : "transparent",
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: isSelected
                          ? FONTS.bodySemiBold
                          : FONTS.bodyMedium,
                        fontSize: 11,
                        color: isSelected ? palette.text : palette.textMuted,
                      }}
                    >
                      {pt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      )}

      {/* Slim Monthly Budget Footer Bar */}
      <View
        className="pt-3 gap-1.5"
        style={{
          borderTopWidth: 1,
          borderTopColor: palette.divider,
        }}
      >
        <View
          className="rounded-full overflow-hidden"
          style={{
            height: 5,
            backgroundColor: trackColor,
          }}
        >
          <View
            style={{
              height: "100%",
              width: `${usedPercent}%`,
              borderRadius: 999,
              backgroundColor: statusAccent,
            }}
          />
        </View>
        <View className="flex-row items-center justify-between">
          <Text
            style={{
              fontFamily: FONTS.bodyMedium,
              fontSize: 11,
              color: palette.textMuted,
              fontVariant: ["tabular-nums"],
            }}
          >
            {formatINR(data.totalSpent)} spent
          </Text>
          <Text
            style={{
              fontFamily: FONTS.bodySemiBold,
              fontSize: 11,
              color: isOverBudget
                ? statusAccent
                : isNearLimit
                  ? COLORS.warning
                  : palette.positiveText,
              fontVariant: ["tabular-nums"],
            }}
          >
            {isOverBudget
              ? `${formatINR(Math.abs(remaining))} over limit`
              : `${formatINR(remaining)} left`}
          </Text>
        </View>
      </View>
    </View>
  );
}
