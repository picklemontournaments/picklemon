import React from "react";
import { View, Text, Pressable } from "react-native";

export interface SectionProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  children: React.ReactNode;
}

export function Section({
  title,
  actionLabel,
  onAction,
  children,
}: SectionProps) {
  return (
    <View>
      <View className="flex-row justify-between items-center mb-4">
        <Text
          className="text-sky uppercase tracking-widest text-xs"
          style={{ fontFamily: "Exo2_700Bold" }}
        >
          {title}
        </Text>
        {actionLabel && onAction && (
          <Pressable onPress={onAction} hitSlop={8}>
            <Text
              className="text-sky text-xs"
              style={{ fontFamily: "DMSans_500Medium" }}
            >
              {actionLabel}
            </Text>
          </Pressable>
        )}
      </View>
      {children}
    </View>
  );
}
