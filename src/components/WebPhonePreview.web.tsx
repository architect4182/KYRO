import { toPng } from "html-to-image";
import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useWalletStore } from "../store/useWalletStore";
import {
  clearAllScreenshots,
  deleteScreenshot,
  loadScreenshots,
  saveScreenshot,
  type StoredScreenshot,
} from "../utils/screenshotStore.web";

interface WebPhonePreviewProps {
  children: ReactNode;
}

type TitaniumFinishId = "black" | "natural" | "desert" | "white";
type CaptureMode = "screen" | "framed";

interface TitaniumFinish {
  id: TitaniumFinishId;
  name: string;
  swatch: string;
  frameGradient: string;
  outerBorder: string;
  buttonColor: string;
  highlight: string;
}

const TITANIUM_FINISHES: TitaniumFinish[] = [
  {
    id: "black",
    name: "Black Titanium",
    swatch: "#26262a",
    frameGradient: "linear-gradient(145deg, #3a3a40 0%, #17171a 45%, #27272c 100%)",
    outerBorder: "rgba(255, 255, 255, 0.16)",
    buttonColor: "#2d2d33",
    highlight: "rgba(255, 255, 255, 0.14)",
  },
  {
    id: "natural",
    name: "Natural Titanium",
    swatch: "#a8a298",
    frameGradient: "linear-gradient(145deg, #d7d2c8 0%, #8f8a81 48%, #b9b3a9 100%)",
    outerBorder: "rgba(255, 255, 255, 0.52)",
    buttonColor: "#9c978e",
    highlight: "rgba(255, 255, 255, 0.45)",
  },
  {
    id: "desert",
    name: "Desert Titanium",
    swatch: "#bfa18a",
    frameGradient: "linear-gradient(145deg, #dfc3ad 0%, #997b65 48%, #c9ac95 100%)",
    outerBorder: "rgba(255, 240, 224, 0.52)",
    buttonColor: "#a88a74",
    highlight: "rgba(255, 238, 220, 0.42)",
  },
  {
    id: "white",
    name: "White Titanium",
    swatch: "#e7e7e4",
    frameGradient: "linear-gradient(145deg, #f8f8f6 0%, #c8c8c4 48%, #ebebe8 100%)",
    outerBorder: "rgba(255, 255, 255, 0.85)",
    buttonColor: "#d3d3cf",
    highlight: "rgba(255, 255, 255, 0.72)",
  },
];

// Exact iPhone 16 Pro logical dimensions (pt)
const SCREEN_W = 402;
const SCREEN_H = 874;
const BEZEL = 11;
const FRAME_W = SCREEN_W + BEZEL * 2;
const FRAME_H = SCREEN_H + BEZEL * 2;
const STATUS_BAR_H = 48;
const MOBILE_BREAKPOINT = 768;

function formatShotTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function slugifyFileName(label: string): string {
  return (
    label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "kyro-screenshot"
  );
}

function CameraIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}

function DownloadIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function TrashIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

function StatusIcons({ color }: { color: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, color }}>
      {/* Cellular signal bars */}
      <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor" aria-hidden="true">
        <rect x="0" y="7" width="3" height="4" rx="1" />
        <rect x="4.5" y="5" width="3" height="6" rx="1" />
        <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
        <rect x="13.5" y="0" width="3" height="11" rx="1" />
      </svg>
      {/* Wi-Fi */}
      <svg width="15" height="11" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <path d="M1.5 4.2a9.5 9.5 0 0 1 13 0" />
        <path d="M4.2 7a5.8 5.8 0 0 1 7.6 0" />
        <circle cx="8" cy="10" r="1" fill="currentColor" stroke="none" />
      </svg>
      {/* Battery */}
      <div style={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <div
          style={{
            width: 23,
            height: 11.5,
            borderRadius: 3.5,
            border: `1.2px solid ${color}`,
            opacity: 0.9,
            padding: 1.5,
            display: "flex",
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: "82%",
              height: "100%",
              borderRadius: 1.5,
              backgroundColor: color,
            }}
          />
        </div>
        <div
          style={{
            width: 1.6,
            height: 4,
            borderRadius: "0 1px 1px 0",
            backgroundColor: color,
            opacity: 0.6,
          }}
        />
      </div>
    </div>
  );
}

export function WebPhonePreview({ children }: WebPhonePreviewProps) {
  const theme = useWalletStore((s) => s.theme);
  const isDark = theme === "dark";

  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== "undefined" ? window.innerWidth : 1440,
    height: typeof window !== "undefined" ? window.innerHeight : 900,
  }));
  const [frameEnabled, setFrameEnabled] = useState(true);
  const [finishId, setFinishId] = useState<TitaniumFinishId>("black");
  const [captureMode, setCaptureMode] = useState<CaptureMode>("screen");
  const [shotLabel, setShotLabel] = useState("");
  const [screenshots, setScreenshots] = useState<StoredScreenshot[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [flashVisible, setFlashVisible] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedShot, setSelectedShot] = useState<StoredScreenshot | null>(null);

  const screenRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const finish = useMemo(
    () => TITANIUM_FINISHES.find((f) => f.id === finishId) ?? TITANIUM_FINISHES[0],
    [finishId],
  );

  // Track window size so actual mobile web browsers get the full-bleed app
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Load persisted screenshots from IndexedDB
  useEffect(() => {
    let active = true;
    loadScreenshots().then((items) => {
      if (active) setScreenshots(items);
    });
    return () => {
      active = false;
    };
  }, []);

  // Close lightbox on Escape key
  useEffect(() => {
    if (!selectedShot || typeof window === "undefined") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedShot(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedShot]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const handleCapture = useCallback(async () => {
    const target = captureMode === "framed" ? frameRef.current : screenRef.current;
    if (!target || isCapturing) return;

    setIsCapturing(true);
    try {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

      const width = captureMode === "framed" ? FRAME_W + 32 : SCREEN_W;
      const height = captureMode === "framed" ? FRAME_H + 32 : SCREEN_H;

      const dataUrl = await toPng(target, {
        pixelRatio: 2,
        cacheBust: false,
        backgroundColor:
          captureMode === "screen" ? (isDark ? "#000000" : "#F6F7FB") : undefined,
        style: {
          transform: "none",
        },
      });

      setFlashVisible(true);
      window.setTimeout(() => setFlashVisible(false), 180);

      const nextNumber = screenshots.length + 1;
      const label = shotLabel.trim() || `KYRO Shot ${nextNumber}`;
      const shot: StoredScreenshot = {
        id: `shot-${Date.now()}`,
        label,
        dataUrl,
        capturedAt: Date.now(),
        mode: captureMode,
        width: width * 2,
        height: height * 2,
      };

      await saveScreenshot(shot);
      setScreenshots((prev) => [shot, ...prev]);
      setShotLabel("");
      showToast(`Saved "${label}"`);
    } catch {
      showToast("Capture failed — try Screen Only mode");
    } finally {
      setIsCapturing(false);
    }
  }, [captureMode, isCapturing, isDark, screenshots.length, shotLabel, showToast]);

  const handleDeleteShot = useCallback(
    async (id: string) => {
      await deleteScreenshot(id);
      setScreenshots((prev) => prev.filter((item) => item.id !== id));
      setSelectedShot((curr) => (curr?.id === id ? null : curr));
      showToast("Screenshot deleted");
    },
    [showToast],
  );

  const handleClearAll = useCallback(async () => {
    if (screenshots.length === 0) return;
    await clearAllScreenshots();
    setScreenshots([]);
    setSelectedShot(null);
    showToast("Cleared all screenshots");
  }, [screenshots.length, showToast]);

  const handleDownloadAll = useCallback(() => {
    screenshots.forEach((shot, index) => {
      window.setTimeout(() => {
        triggerDownload(shot.dataUrl, `${slugifyFileName(shot.label)}.png`);
      }, index * 220);
    });
    if (screenshots.length > 0) {
      showToast(`Downloading ${screenshots.length} PNG${screenshots.length > 1 ? "s" : ""}`);
    }
  }, [screenshots, showToast]);

  // Mobile web browsers always render the app full-bleed without a desktop bezel
  if (viewport.width < MOBILE_BREAKPOINT) {
    return <>{children}</>;
  }

  // User toggled into raw full-bleed web view
  if (!frameEnabled) {
    return (
      <div style={{ position: "relative", flex: 1, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        {children}
        <button
          type="button"
          onClick={() => setFrameEnabled(true)}
          style={{
            position: "fixed",
            top: 14,
            right: 14,
            zIndex: 9999,
            borderRadius: 999,
            padding: "8px 14px",
            border: "1px solid rgba(196, 181, 253, 0.35)",
            backgroundColor: "rgba(15, 15, 18, 0.9)",
            backdropFilter: "blur(12px)",
            color: "#F4F4F5",
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: "system-ui, -apple-system, sans-serif",
            boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
          }}
        >
          iPhone 16 Pro Preview
        </button>
      </div>
    );
  }

  // Scale chassis neatly so it fits inside laptop viewports alongside the studio panel
  const showSidebar = viewport.width >= 900;
  const availH = Math.max(540, viewport.height - 48);
  const availW = showSidebar ? Math.max(320, viewport.width - 420) : Math.max(320, viewport.width - 48);
  const scale = Math.min(1, availH / (FRAME_H + 32), availW / (FRAME_W + 32));
  const scaledW = Math.round((FRAME_W + 32) * scale);
  const scaledH = Math.round((FRAME_H + 32) * scale);

  const statusColor = isDark ? "#F8FAFC" : "#0B1120";
  const screenBg = isDark ? "#000000" : "#F6F7FB";

  const studioCardStyle: CSSProperties = {
    backgroundColor: "rgba(18, 18, 22, 0.88)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: 20,
    padding: 16,
    boxShadow: "0 18px 40px rgba(0, 0, 0, 0.45)",
    backdropFilter: "blur(16px)",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        background:
          "radial-gradient(circle at 30% 20%, rgba(74, 61, 124, 0.24) 0%, rgba(9, 9, 11, 1) 48%, #040406 100%)",
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: showSidebar ? 36 : 0,
        padding: "16px 24px",
        boxSizing: "border-box",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        color: "#F4F4F5",
        overflow: "hidden",
      }}
    >
      {/* Left: Scaled iPhone 16 Pro Device Stage */}
      <div
        style={{
          width: scaledW,
          height: scaledH,
          position: "relative",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          ref={frameRef}
          style={{
            width: FRAME_W + 32,
            height: FRAME_H + 32,
            padding: 16,
            boxSizing: "border-box",
            transform: `scale(${scale})`,
            transformOrigin: "center center",
            position: "relative",
            flexShrink: 0,
          }}
        >
          {/* Side Hardware Buttons — Left (Action + Volume) */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 12.5,
              top: 174,
              width: 3.5,
              height: 30,
              borderRadius: "2px 0 0 2px",
              backgroundColor: finish.buttonColor,
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 12.5,
              top: 224,
              width: 3.5,
              height: 54,
              borderRadius: "2px 0 0 2px",
              backgroundColor: finish.buttonColor,
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 12.5,
              top: 292,
              width: 3.5,
              height: 54,
              borderRadius: "2px 0 0 2px",
              backgroundColor: finish.buttonColor,
            }}
          />
          {/* Side Hardware Buttons — Right (Power + Camera Control) */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              right: 12.5,
              top: 242,
              width: 3.5,
              height: 82,
              borderRadius: "0 2px 2px 0",
              backgroundColor: finish.buttonColor,
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              right: 13.5,
              top: 526,
              width: 2.5,
              height: 56,
              borderRadius: "0 2px 2px 0",
              backgroundColor: finish.buttonColor,
              opacity: 0.78,
            }}
          />

          {/* Titanium Chassis */}
          <div
            style={{
              width: FRAME_W,
              height: FRAME_H,
              borderRadius: 58,
              padding: BEZEL,
              boxSizing: "border-box",
              background: finish.frameGradient,
              border: `1.5px solid ${finish.outerBorder}`,
              boxShadow: `0 28px 70px rgba(0, 0, 0, 0.7), inset 0 0 0 1px ${finish.highlight}, inset 0 1px 2px rgba(255,255,255,0.22)`,
              position: "relative",
            }}
          >
            {/* Inner Black Glass Border + Screen Viewport */}
            <div
              ref={screenRef}
              style={{
                width: SCREEN_W,
                height: SCREEN_H,
                borderRadius: 47,
                overflow: "hidden",
                position: "relative",
                display: "flex",
                flexDirection: "column",
                backgroundColor: screenBg,
                // Creates containing block for fixed/absolute overlays (dock, launch screen)
                transform: "translateZ(0)",
                boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.85)",
              }}
            >
              {/* Simulated iOS 26 / iPhone 16 Pro Status Bar & Dynamic Island */}
              <div
                style={{
                  height: STATUS_BAR_H,
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingLeft: 28,
                  paddingRight: 24,
                  paddingTop: 4,
                  backgroundColor: screenBg,
                  position: "relative",
                  zIndex: 50,
                  userSelect: "none",
                }}
              >
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    letterSpacing: -0.2,
                    color: statusColor,
                    width: 48,
                  }}
                >
                  9:41
                </span>

                {/* Dynamic Island */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: 10,
                    transform: "translateX(-50%)",
                    width: 120,
                    height: 34,
                    borderRadius: 999,
                    backgroundColor: "#000000",
                    boxShadow: "inset 0 0 0 0.5px rgba(255,255,255,0.08)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    paddingRight: 10,
                    boxSizing: "border-box",
                  }}
                >
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      background:
                        "radial-gradient(circle at 35% 35%, #2b3556 0%, #090b12 58%, #020204 100%)",
                      boxShadow: "inset 0 0 2px rgba(130, 150, 220, 0.35)",
                    }}
                  />
                </div>

                <StatusIcons color={statusColor} />
              </div>

              {/* Actual KYRO React Native App Viewport */}
              <div
                style={{
                  flex: 1,
                  minHeight: 0,
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                }}
              >
                {children}
              </div>

              {/* Home Indicator Bar */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  bottom: 7,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 132,
                  height: 4.5,
                  borderRadius: 999,
                  backgroundColor: isDark
                    ? "rgba(255, 255, 255, 0.68)"
                    : "rgba(11, 17, 32, 0.55)",
                  pointerEvents: "none",
                  zIndex: 60,
                }}
              />

              {/* Shutter Flash */}
              {flashVisible ? (
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    inset: 0,
                    backgroundColor: "#FFFFFF",
                    opacity: 0.72,
                    pointerEvents: "none",
                    zIndex: 80,
                  }}
                />
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Screenshot Studio Control Panel */}
      {showSidebar ? (
        <aside
          aria-label="iPhone 16 Pro Screenshot Studio"
          style={{
            width: 340,
            maxHeight: "calc(100vh - 36px)",
            display: "flex",
            flexDirection: "column",
            gap: 14,
            flexShrink: 0,
            overflowY: "auto",
            paddingRight: 2,
          }}
        >
          {/* Controls Card */}
          <div style={studioCardStyle}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#F8FAFC", letterSpacing: -0.2 }}>
                  iPhone 16 Pro
                </div>
                <div style={{ fontSize: 12, color: "#A1A1AA", marginTop: 2 }}>
                  402 × 874 · Web Preview Studio
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFrameEnabled(false)}
                style={{
                  borderRadius: 999,
                  padding: "6px 11px",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  backgroundColor: "rgba(255, 255, 255, 0.05)",
                  color: "#E4E4E7",
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Full View
              </button>
            </div>

            {/* Titanium Finish Swatches */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#A1A1AA", textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 8 }}>
                Finish · {finish.name}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {TITANIUM_FINISHES.map((item) => {
                  const active = item.id === finishId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={item.name}
                      aria-label={item.name}
                      onClick={() => setFinishId(item.id)}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 999,
                        backgroundColor: item.swatch,
                        border: active
                          ? "2px solid #C4B5FD"
                          : "1px solid rgba(255, 255, 255, 0.25)",
                        boxShadow: active
                          ? "0 0 0 2px rgba(196, 181, 253, 0.28)"
                          : "none",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Capture Mode Toggle */}
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#A1A1AA", textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 8 }}>
                Capture Format
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 6,
                  backgroundColor: "rgba(255, 255, 255, 0.05)",
                  borderRadius: 999,
                  padding: 3,
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                }}
              >
                {(
                  [
                    { id: "screen", label: "Screen Only" },
                    { id: "framed", label: "With Frame" },
                  ] as const
                ).map((option) => {
                  const active = captureMode === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setCaptureMode(option.id)}
                      style={{
                        borderRadius: 999,
                        padding: "7px 10px",
                        border: "none",
                        backgroundColor: active ? "#C4B5FD" : "transparent",
                        color: active ? "#1E0E4E" : "#D4D4D8",
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Name Input */}
            <input
              type="text"
              value={shotLabel}
              onChange={(event) => setShotLabel(event.target.value)}
              placeholder={`Name (default: KYRO Shot ${screenshots.length + 1})`}
              style={{
                width: "100%",
                boxSizing: "border-box",
                borderRadius: 12,
                border: "1px solid rgba(255, 255, 255, 0.12)",
                backgroundColor: "rgba(0, 0, 0, 0.35)",
                color: "#F4F4F5",
                padding: "9px 12px",
                fontSize: 12,
                outline: "none",
                marginBottom: 10,
              }}
            />

            {/* Primary Capture CTA */}
            <button
              type="button"
              onClick={handleCapture}
              disabled={isCapturing}
              style={{
                width: "100%",
                borderRadius: 999,
                padding: "11px 16px",
                border: "none",
                background: isCapturing
                  ? "rgba(196, 181, 253, 0.6)"
                  : "linear-gradient(135deg, #C4B5FD 0%, #A78BFA 100%)",
                color: "#1E0E4E",
                fontSize: 13,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                cursor: isCapturing ? "wait" : "pointer",
                boxShadow: "0 8px 20px rgba(167, 139, 250, 0.25)",
              }}
            >
              <CameraIcon size={16} />
              <span>{isCapturing ? "Capturing..." : "Take Screenshot"}</span>
            </button>

            {toast ? (
              <div
                role="status"
                style={{
                  marginTop: 10,
                  fontSize: 12,
                  fontWeight: 500,
                  color: "#D1FAE5",
                  backgroundColor: "rgba(5, 150, 105, 0.18)",
                  border: "1px solid rgba(16, 185, 129, 0.3)",
                  borderRadius: 10,
                  padding: "7px 10px",
                  textAlign: "center",
                }}
              >
                {toast}
              </div>
            ) : null}
          </div>

          {/* Saved Screenshots Gallery Card */}
          <div style={studioCardStyle}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#F8FAFC" }}>
                Saved Screenshots
                <span
                  style={{
                    marginLeft: 8,
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#E7DEFF",
                    backgroundColor: "rgba(74, 61, 124, 0.7)",
                    borderRadius: 999,
                    padding: "2px 8px",
                  }}
                >
                  {screenshots.length}
                </span>
              </div>

              {screenshots.length > 0 ? (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <button
                    type="button"
                    onClick={handleDownloadAll}
                    title="Download all PNGs"
                    style={{
                      borderRadius: 8,
                      padding: "5px 8px",
                      border: "1px solid rgba(255, 255, 255, 0.12)",
                      backgroundColor: "rgba(255, 255, 255, 0.05)",
                      color: "#E4E4E7",
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <DownloadIcon size={12} />
                    All
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    title="Clear all screenshots"
                    style={{
                      borderRadius: 8,
                      padding: "5px 8px",
                      border: "1px solid rgba(255, 180, 171, 0.25)",
                      backgroundColor: "rgba(147, 0, 10, 0.22)",
                      color: "#FFB4AB",
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Clear
                  </button>
                </div>
              ) : null}
            </div>

            {screenshots.length === 0 ? (
              <div
                style={{
                  borderRadius: 14,
                  border: "1px dashed rgba(255, 255, 255, 0.14)",
                  padding: "26px 16px",
                  textAlign: "center",
                  color: "#A1A1AA",
                  fontSize: 12,
                  lineHeight: 1.5,
                }}
              >
                No screenshots yet.
                <br />
                Click <strong>Take Screenshot</strong> to save crisp Retina PNGs locally in your browser.
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                  maxHeight: 330,
                  overflowY: "auto",
                  paddingRight: 2,
                }}
              >
                {screenshots.map((shot) => (
                  <div
                    key={shot.id}
                    style={{
                      borderRadius: 12,
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      backgroundColor: "rgba(0, 0, 0, 0.45)",
                      overflow: "hidden",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedShot(shot)}
                      style={{
                        border: "none",
                        padding: 0,
                        margin: 0,
                        backgroundColor: "transparent",
                        cursor: "pointer",
                        display: "block",
                        width: "100%",
                        aspectRatio: "9 / 16",
                        overflow: "hidden",
                      }}
                    >
                      <img
                        src={shot.dataUrl}
                        alt={shot.label}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: shot.mode === "framed" ? "contain" : "cover",
                          display: "block",
                        }}
                      />
                    </button>

                    <div style={{ padding: "7px 8px", display: "flex", flexDirection: "column", gap: 6 }}>
                      <div
                        title={shot.label}
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          color: "#F4F4F5",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {shot.label}
                      </div>

                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4 }}>
                        <span style={{ fontSize: 10, color: "#A1A1AA" }}>
                          {formatShotTime(shot.capturedAt)}
                        </span>
                        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                          <button
                            type="button"
                            title="Download PNG"
                            aria-label={`Download ${shot.label}`}
                            onClick={() =>
                              triggerDownload(shot.dataUrl, `${slugifyFileName(shot.label)}.png`)
                            }
                            style={{
                              width: 24,
                              height: 24,
                              borderRadius: 6,
                              border: "1px solid rgba(255,255,255,0.12)",
                              backgroundColor: "rgba(255,255,255,0.06)",
                              color: "#E4E4E7",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                              padding: 0,
                            }}
                          >
                            <DownloadIcon size={12} />
                          </button>
                          <button
                            type="button"
                            title="Delete screenshot"
                            aria-label={`Delete ${shot.label}`}
                            onClick={() => handleDeleteShot(shot.id)}
                            style={{
                              width: 24,
                              height: 24,
                              borderRadius: 6,
                              border: "1px solid rgba(255,180,171,0.22)",
                              backgroundColor: "rgba(147,0,10,0.22)",
                              color: "#FFB4AB",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                              padding: 0,
                            }}
                          >
                            <TrashIcon size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      ) : (
        /* Compact floating capture button for medium tablet web viewports */
        <button
          type="button"
          onClick={handleCapture}
          disabled={isCapturing}
          aria-label="Take screenshot"
          style={{
            position: "fixed",
            bottom: 20,
            right: 20,
            zIndex: 9999,
            borderRadius: 999,
            padding: "11px 16px",
            border: "none",
            backgroundColor: "#C4B5FD",
            color: "#1E0E4E",
            fontSize: 13,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            gap: 8,
            cursor: "pointer",
            boxShadow: "0 12px 28px rgba(0,0,0,0.5)",
          }}
        >
          <CameraIcon size={16} />
          <span>{isCapturing ? "Saving..." : `Capture (${screenshots.length})`}</span>
        </button>
      )}

      {/* Full-Size Screenshot Lightbox */}
      {selectedShot ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedShot.label}
          onClick={() => setSelectedShot(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 10000,
            backgroundColor: "rgba(0, 0, 0, 0.84)",
            backdropFilter: "blur(10px)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            gap: 14,
          }}
        >
          <img
            src={selectedShot.dataUrl}
            alt={selectedShot.label}
            onClick={(event) => event.stopPropagation()}
            style={{
              maxHeight: "78vh",
              maxWidth: "88vw",
              borderRadius: selectedShot.mode === "framed" ? 18 : 24,
              boxShadow: "0 24px 64px rgba(0, 0, 0, 0.65)",
            }}
          />
          <div
            onClick={(event) => event.stopPropagation()}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              backgroundColor: "rgba(24, 24, 27, 0.92)",
              border: "1px solid rgba(255, 255, 255, 0.14)",
              borderRadius: 999,
              padding: "8px 14px",
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 600, color: "#F4F4F5" }}>
              {selectedShot.label}
            </span>
            <span style={{ fontSize: 11, color: "#A1A1AA" }}>
              {selectedShot.width}×{selectedShot.height} · {selectedShot.mode}
            </span>
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  selectedShot.dataUrl,
                  `${slugifyFileName(selectedShot.label)}.png`,
                )
              }
              style={{
                borderRadius: 999,
                padding: "6px 12px",
                border: "none",
                backgroundColor: "#C4B5FD",
                color: "#1E0E4E",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <DownloadIcon size={13} />
              Download PNG
            </button>
            <button
              type="button"
              onClick={() => setSelectedShot(null)}
              style={{
                borderRadius: 999,
                padding: "6px 12px",
                border: "1px solid rgba(255, 255, 255, 0.16)",
                backgroundColor: "transparent",
                color: "#E4E4E7",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
