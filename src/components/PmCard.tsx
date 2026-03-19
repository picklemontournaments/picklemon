import React, { type ReactNode } from "react";
import { View, type ViewStyle } from "react-native";

export interface PmCardProps {
  children: ReactNode;
  style?: ViewStyle;
}

export function PmCard({ children, style }: PmCardProps) {
  return (
    <View
      style={[
        {
          backgroundColor: "#060F1E",
          borderRadius: 20,
          overflow: "hidden",
          position: "relative",
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
