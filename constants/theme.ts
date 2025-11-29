/**
 * Portflo Theme - Elegant & Friendly Finance Design
 * 
 */

export const Colors = {
  // Hintergründe - wärmer und freundlicher
  primaryStrong: "#FAFAFA", // Sehr helles Grau/Weiß (statt dunkel)
  background: "#FFFFFF", // Reines Weiß
  surface: "#F5F5F5", // Sehr helles Grau für Cards

  // Karten & Panels - weiche, freundliche Töne
  cardBackground: "#FFFFFF", // Weiße Karten
  cardBorder: "#E5E7EB", // Sehr dezente Border

  // Akzente - eleganter und freundlicher
  primaryAccent: "#2563EB", // Freundliches Blau (etwas dunkler als vorher)
  primaryAccentLight: "#3B82F6", // Helleres Blau für Hover

  // Text - warm und lesbar
  textPrimary: "#111827", // Fast schwarz, aber warm
  textSecondary: "#6B7280", // Warmes Grau
  textTertiary: "#9CA3AF", // Sehr dezentes Grau

  // Finanz-Farben - freundlicher
  gainGreen: "#10B981", // Freundliches Grün (Emerald)
  gainGreenLight: "#D1FAE5", // Sehr helles Grün für Hintergründe
  lossRed: "#EF4444", // Freundliches Rot (nicht zu aggressiv)
  lossRedLight: "#FEE2E2", // Sehr helles Rot für Hintergründe

  // UI-Elemente
  border: "#E5E7EB", // Sehr dezente Borders
  divider: "#F3F4F6", // Sehr subtile Divider

  // Status
  error: "#EF4444",
  success: "#10B981",
  warning: "#F59E0B",
  info: "#3B82F6",

  // Hover & Active States
  hover: "#F9FAFB",
  active: "#F3F4F6",
};

export const Typography = {
  fontFamily: "Inter",
  fontFamilyMono: "Inter",

  // Schriftgrößen
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    "2xl": 24,
    "3xl": 30,
    "4xl": 36,
  },

  // Gewichte
  weights: {
    normal: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
  },

  // Tabular Numbers für konsistente Zahlen-Darstellung
  tabularNumbers: {
    fontVariant: ["tabular-nums"] as const,
  },

  // Line Heights
  lineHeights: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  "3xl": 64,
};

export const BorderRadius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  "2xl": 20,
  full: 9999,
};

export const Shadows = {
  // Weiche, elegante Schatten
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  elevated: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  large: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
  },
};

// Animationen
export const Animations = {
  fast: 150,
  normal: 300,
  slow: 500,
};
