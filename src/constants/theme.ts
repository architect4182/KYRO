export type ThemeMode = "dark" | "light";

export const COLORS = {
  midnightNavy: "#0B1120",
  midnightNavyElevated: "#151B2B",
  onMidnight: "#F8FAFC",
  onMidnightMuted: "#94A3B8",
  softLavender: "#C4B5FD",
  onSoftLavender: "#1E0E4E",
  lavenderTint: "#EDE9FE",
  onLavenderTint: "#3B2874",

  success: "#059669",
  successContainer: "#D1FAE5",
  onSuccessContainer: "#065F46",

  warning: "#D97706",
  warningContainer: "#FEF3C7",
  onWarningContainer: "#92400E",

  lightPrimary: "#0B1120",
  lightOnPrimary: "#FFFFFF",
  lightPrimaryContainer: "#151B2B",
  lightSecondary: "#625595",
  lightSecondaryContainer: "#E7DEFF",
  lightSurface: "#F6F7FB",
  lightSurfaceBright: "#FFFFFF",
  lightSurfaceContainerLowest: "#FFFFFF",
  lightSurfaceContainerLow: "#EFF2F9",
  lightSurfaceContainer: "#E5EAF5",
  lightOnSurface: "#0B1C30",
  lightOnSurfaceVariant: "#505F76",
  lightOutline: "#76777D",
  lightOutlineVariant: "#CBD5E1",

  darkPrimary: "#C4B5FD",
  darkOnPrimary: "#1E0E4E",
  darkSecondary: "#CCBEFF",
  darkSecondaryContainer: "#4A3D7C",
  darkOnSecondaryContainer: "#E7DEFF",
  darkSurface: "#000000",
  darkSurfaceContainerLow: "#09090B",
  darkSurfaceContainer: "#0F0F12",
  darkSurfaceContainerHigh: "#18181B",
  darkSurfaceContainerHighest: "#27272A",
  darkOnSurface: "#F4F4F5",
  darkOnSurfaceVariant: "#A1A1AA",
  darkOutline: "#71717A",
  darkOutlineVariant: "#27272A",

  mastercardRed: "#EB001B",
  mastercardOrange: "#F79E1B",
} as const;

export interface SemanticPalette {
  isDark: boolean;
  bgGradient: [string, string, string];
  surface: string;
  glassBg: string;
  glassStrongBg: string;
  glassBorder: string;
  headerBg: string;
  headerBorder: string;
  dockBg: string;
  dockBorder: string;
  modalBg: string;
  modalBackdrop: string;
  rowHover: string;
  divider: string;
  surfaceSubtle: string;
  iconBoxBg: string;
  iconBoxAccentBg: string;
  iconBoxAccentFg: string;
  text: string;
  textMuted: string;
  accent: string;
  primaryBg: string;
  primaryFg: string;
  activePillBg: string;
  activePillFg: string;
  chipInactiveBg: string;
  chipInactiveBorder: string;
  chipActiveBg: string;
  chipActiveFg: string;
  positiveText: string;
  switchOffTrack: string;
  switchOnTrack: string;
  switchOffThumb: string;
  switchOnThumb: string;
  segmentTrack: string;
  segments: {
    "midnight-navy": string;
    "light-secondary": string;
    "soft-lavender": string;
    "light-outline": string;
  };
  progressFill: string;
}

export const LIGHT_PALETTE: SemanticPalette = {
  isDark: false,
  bgGradient: ["rgba(237, 233, 254, 0.72)", "#F6F7FB", "#EFF2F9"],
  surface: "#F6F7FB",
  glassBg: "rgba(255, 255, 255, 0.85)",
  glassStrongBg: "rgba(255, 255, 255, 0.94)",
  glassBorder: "rgba(203, 213, 225, 0.48)",
  headerBg: "rgba(246, 247, 251, 0.88)",
  headerBorder: "rgba(203, 213, 225, 0.38)",
  dockBg: "rgba(255, 255, 255, 0.88)",
  dockBorder: "rgba(255, 255, 255, 0.92)",
  modalBg: "rgba(255, 255, 255, 0.96)",
  modalBackdrop: "rgba(11, 17, 32, 0.52)",
  rowHover: "#EFF2F9",
  divider: "rgba(203, 213, 225, 0.38)",
  surfaceSubtle: "rgba(239, 242, 249, 0.85)",
  iconBoxBg: "#EFF2F9",
  iconBoxAccentBg: "#EDE9FE",
  iconBoxAccentFg: "#3B2874",
  text: "#0B1C30",
  textMuted: "#505F76",
  accent: "#625595",
  primaryBg: "#0B1120",
  primaryFg: "#FFFFFF",
  activePillBg: "#EDE9FE",
  activePillFg: "#3B2874",
  chipInactiveBg: "rgba(255, 255, 255, 0.82)",
  chipInactiveBorder: "rgba(203, 213, 225, 0.5)",
  chipActiveBg: "#0B1120",
  chipActiveFg: "#F8FAFC",
  positiveText: "#065F46",
  switchOffTrack: "#CBD5E1",
  switchOnTrack: "#0B1120",
  switchOffThumb: "#FFFFFF",
  switchOnThumb: "#F8FAFC",
  segmentTrack: "#EFF2F9",
  segments: {
    "midnight-navy": "#0B1120",
    "light-secondary": "#625595",
    "soft-lavender": "#A78BFA",
    "light-outline": "#94A3B8",
  },
  progressFill: "#0B1120",
};

export const DARK_PALETTE: SemanticPalette = {
  isDark: true,
  bgGradient: ["#000000", "#000000", "#000000"],
  surface: "#000000",
  glassBg: "rgba(15, 15, 18, 0.86)",
  glassStrongBg: "rgba(24, 24, 27, 0.94)",
  glassBorder: "rgba(39, 39, 42, 0.88)",
  headerBg: "rgba(0, 0, 0, 0.82)",
  headerBorder: "rgba(39, 39, 42, 0.65)",
  dockBg: "rgba(15, 15, 18, 0.88)",
  dockBorder: "rgba(39, 39, 42, 0.82)",
  modalBg: "rgba(15, 15, 18, 0.97)",
  modalBackdrop: "rgba(0, 0, 0, 0.72)",
  rowHover: "#18181B",
  divider: "rgba(39, 39, 42, 0.75)",
  surfaceSubtle: "rgba(24, 24, 27, 0.88)",
  iconBoxBg: "#18181B",
  iconBoxAccentBg: "#4A3D7C",
  iconBoxAccentFg: "#E7DEFF",
  text: "#F4F4F5",
  textMuted: "#A1A1AA",
  accent: "#C4B5FD",
  primaryBg: "#C4B5FD",
  primaryFg: "#1E0E4E",
  activePillBg: "#4A3D7C",
  activePillFg: "#E7DEFF",
  chipInactiveBg: "rgba(15, 15, 18, 0.82)",
  chipInactiveBorder: "rgba(39, 39, 42, 0.82)",
  chipActiveBg: "#C4B5FD",
  chipActiveFg: "#1E0E4E",
  positiveText: "#D1FAE5",
  switchOffTrack: "#27272A",
  switchOnTrack: "#C4B5FD",
  switchOffThumb: "#F4F4F5",
  switchOnThumb: "#1E0E4E",
  segmentTrack: "#18181B",
  segments: {
    "midnight-navy": "#C4B5FD",
    "light-secondary": "#8B7CE8",
    "soft-lavender": "#5B4B9A",
    "light-outline": "#52525B",
  },
  progressFill: "#C4B5FD",
};

export const FONTS = {
  headlineBold: "Mulish_700Bold",
  headlineSemiBold: "Mulish_600SemiBold",
  bodyRegular: "InstrumentSans_400Regular",
  bodyMedium: "InstrumentSans_500Medium",
  bodySemiBold: "InstrumentSans_600SemiBold",
  monoMedium: "SourceCodePro_500Medium",
} as const;

export const CARD_ASPECT_RATIO = 1.586;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  section: 24,
  pageMargin: 16,
} as const;

export const SHADOWS = {
  card: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 20,
    elevation: 8,
  },
  glass: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 3,
  },
  dock: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 12,
  },
} as const;
