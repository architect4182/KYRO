import type { ReactNode } from "react";

interface WebPhonePreviewProps {
  children: ReactNode;
}

/**
 * Native passthrough: the iPhone 16 Pro preview frame and screenshot studio
 * are intentionally web-only (implemented in WebPhonePreview.web.tsx).
 */
export function WebPhonePreview({ children }: WebPhonePreviewProps) {
  return <>{children}</>;
}
