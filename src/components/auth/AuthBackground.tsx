import React from "react";
import { View, useWindowDimensions } from "react-native";
import Svg, { Circle } from "react-native-svg";

export function AuthBackground() {
  const { width } = useWindowDimensions();

  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "#0B1A33",
      }}
    >
      {/* Radial glow circle at top */}
      <View
        style={{
          position: "absolute",
          top: -width * 0.5,
          left: width * 0.5 - width,
          width: width * 2,
          height: width * 2,
          borderRadius: width,
          backgroundColor: "#2563EB",
          opacity: 0.07,
        }}
      />

      {/* Concentric arcs (circles) at top-right */}
      <Svg
        width={width + 200}
        height={400}
        style={{
          position: "absolute",
          top: -100,
          right: -150,
        }}
      >
        <Circle
          cx={width + 100}
          cy={100}
          r={180}
          stroke="#2563EB"
          strokeWidth={1}
          fill="none"
          opacity={0.05}
        />
        <Circle
          cx={width + 100}
          cy={100}
          r={240}
          stroke="#2563EB"
          strokeWidth={1}
          fill="none"
          opacity={0.05}
        />
        <Circle
          cx={width + 100}
          cy={100}
          r={300}
          stroke="#2563EB"
          strokeWidth={1}
          fill="none"
          opacity={0.05}
        />
      </Svg>
    </View>
  );
}
