import React from "react";
import { View, Text, Pressable } from "react-native";

export interface SectionHeaderProps {
  title: string;
  count?: number;
  actionLabel?: string;
  onAction?: () => void;
  children?: React.ReactNode;
  style?: { marginTop?: number; marginBottom?: number };
}

export function SectionHeader({
  title,
  count,
  actionLabel,
  onAction,
  children,
  style,
}: SectionHeaderProps) {
  return (
    <View style={{ marginTop: style?.marginTop ?? 0, marginBottom: style?.marginBottom ?? 12 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 10,
              color: "#5BA8DB",
              textTransform: "uppercase",
              letterSpacing: 2,
            }}
          >
            {title}
          </Text>
          {count !== undefined && (
            <View
              style={{
                backgroundColor: "rgba(37, 99, 235, 0.2)",
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 999,
              }}
            >
              <Text
                style={{
                  fontFamily: "Exo2_700Bold",
                  fontSize: 10,
                  color: "#5BA8DB",
                }}
              >
                {count}
              </Text>
            </View>
          )}
        </View>
        {actionLabel && onAction ? (
          <Pressable onPress={onAction} hitSlop={8}>
            <Text
              style={{
                fontFamily: "DMSans_500Medium",
                fontSize: 12,
                color: "#5BA8DB",
              }}
            >
              {actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}
