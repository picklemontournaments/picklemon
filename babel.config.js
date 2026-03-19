// Custom NativeWind babel config without react-native-worklets/plugin
// (worklets plugin is for Reanimated 4+; we use Reanimated 3)
const cssInteropBabel = require("react-native-css-interop/babel");
const nativewindPlugins = cssInteropBabel().plugins.filter(
  (p) => (Array.isArray(p) ? p[0] : p) !== "react-native-worklets/plugin"
);

module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      { plugins: nativewindPlugins },
    ],
    plugins: ["react-native-reanimated/plugin"], // must be last
  };
};
