import React from "react";
import {
  Pressable,
  Text,
  ActivityIndicator,
  StyleSheet,
  type GestureResponderEvent,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type ButtonVariant = "primary" | "secondary" | "gold" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  onPress?: (event: GestureResponderEvent) => void;
  children: React.ReactNode;
  disabled?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-ash-blue",
  secondary: "bg-ocean",
  gold: "bg-gold-bright",
  ghost: "bg-transparent border border-sky",
};

const sizeStyles: Record<ButtonSize, { container: string; text: string }> = {
  sm: { container: "py-2 px-4", text: "text-sm" },
  md: { container: "py-3 px-5", text: "text-base" },
  lg: { container: "py-4 px-6", text: "text-lg" },
};

const variantTextColors: Record<ButtonVariant, string> = {
  primary: "text-pm-white",
  secondary: "text-pm-white",
  gold: "text-midnight",
  ghost: "text-glow",
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth,
  loading,
  onPress,
  children,
  disabled = false,
}: ButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 15, stiffness: 400 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const containerClass = [
    "rounded-xl items-center justify-center",
    variantStyles[variant],
    sizeStyles[size].container,
    fullWidth && "w-full",
    (disabled || loading) && "opacity-70",
  ]
    .filter(Boolean)
    .join(" ");

  const textClass = [
    "font-display font-bold tracking-wide",
    sizeStyles[size].text,
    variantTextColors[variant],
  ].join(" ");

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      style={[styles.pressable, animatedStyle]}
      className={containerClass}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === "gold" ? "#060F1E" : "#F5F9FF"}
        />
      ) : (
        <Text
          className={textClass}
          style={{ fontFamily: "Exo2_700Bold" }}
        >
          {children}
        </Text>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flexDirection: "row",
  },
});
