/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        midnight: "#060F1E",
        deep: "#0B1A33",
        ocean: "#112652",
        sora: "#1E5A9E",
        "ash-blue": "#2563EB",
        bright: "#2B7AC7",
        sky: "#5BA8DB",
        glow: "#8EC8F0",
        cloud: "#D5EAF8",
        ice: "#EFF4F8",
        "pm-white": "#F5F9FF",
        slate: "#445060",
        "slate-lt": "#8A9DB8",
        gold: "#D4A843",
        "gold-bright": "#FDCA5A",
        "gold-pale": "#FBE8A8",
      },
      fontFamily: {
        display: ["Exo2_700Bold"],
        "display-sb": ["Exo2_600SemiBold"],
        "display-black": ["Exo2_900Black"],
        body: ["DMSans_400Regular"],
        "body-medium": ["DMSans_500Medium"],
      },
    },
  },
  plugins: [],
};
