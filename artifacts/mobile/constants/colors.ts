// Tots & Teddies brand palette — derived from the logo
// Teddy bear gray, baby blue (boy), warm pink (girl), clean white

const teddyGray = "#6B737D";
const babyBlue = "#4BA8D4";
const warmPink = "#E8548A";

export const Colors = {
  primary: teddyGray,        // main brand gray (teddy)
  primaryDark: "#4A5158",
  primaryLight: "#8C96A0",

  babyBlue,                  // boy-figure blue
  babyBlueDark: "#3490BB",
  babyBlueLight: "rgba(75,168,212,0.14)",

  warmPink,                  // girl-figure pink
  warmPinkDark: "#CC3D75",
  warmPinkLight: "rgba(232,84,138,0.13)",

  accent: "#F0A500",         // warm golden for CTAs
  accentLight: "rgba(240,165,0,0.14)",

  white: "#FFFFFF",
  offWhite: "#FAF9F8",
  lightGray: "#F0F0F2",
  midGray: "#C8CDD5",
  gray: "#8B95A1",
  darkGray: "#4A5260",
  dark: "#1E2430",

  success: "#34C759",
  warning: "#FF9F0A",
  error: "#FF3B30",

  cardBg: "#FFFFFF",
  screenBg: "#F5F5F7",

  // role colors
  admin: {
    color: "#5B5EA6",
    light: "rgba(91,94,166,0.12)",
    label: "Admin",
  },
  teacher: {
    color: babyBlue,
    light: "rgba(75,168,212,0.12)",
    label: "Teacher",
  },
  parent: {
    color: warmPink,
    light: "rgba(232,84,138,0.12)",
    label: "Parent",
  },
};

export default Colors;
