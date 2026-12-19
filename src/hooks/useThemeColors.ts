import { DARK_PALETTE, LIGHT_PALETTE, type SemanticPalette } from "../constants/theme";
import { useWalletStore } from "../store/useWalletStore";

export function useThemeColors(): SemanticPalette {
  const theme = useWalletStore((s) => s.theme);
  return theme === "dark" ? DARK_PALETTE : LIGHT_PALETTE;
}
