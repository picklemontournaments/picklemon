import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  type TextInputProps,
} from "react-native";
import { Eye, EyeOff } from "lucide-react-native";

interface AuthFormFieldProps extends Omit<TextInputProps, "style"> {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  error?: string;
  status?: "available" | "taken";
}

export function AuthFormField({
  label,
  value,
  onChangeText,
  secureTextEntry = false,
  error,
  status,
  ...rest
}: AuthFormFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState(false);

  const isPassword = secureTextEntry;
  const showToggle = isPassword;
  const showStatus = status === "available" || status === "taken";

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.inputWrapper}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={isPassword && !showPassword}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            styles.input,
            focused && styles.inputFocused,
            (showToggle || showStatus) && styles.inputWithToggle,
          ]}
          placeholderTextColor="#8A9DB8"
          {...rest}
        />
        {showToggle && (
          <Pressable
            onPress={() => setShowPassword(!showPassword)}
            style={styles.toggle}
            hitSlop={8}
          >
            {showPassword ? (
              <EyeOff size={20} color="#8A9DB8" />
            ) : (
              <Eye size={20} color="#8A9DB8" />
            )}
          </Pressable>
        )}
        {showStatus && (
          <View style={[styles.toggle, styles.status]}>
            <Text
              style={{
                fontFamily: "DMSans_500Medium",
                fontSize: 14,
                color: status === "available" ? "#5BA8DB" : "#f87171",
              }}
            >
              {status === "available" ? "✓ available" : "✗ taken"}
            </Text>
          </View>
        )}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
  },
  label: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: "#8A9DB8",
    marginBottom: 8,
  },
  inputWrapper: {
    position: "relative",
  },
  input: {
    backgroundColor: "#112652",
    borderWidth: 1.5,
    borderColor: "rgba(69, 80, 96, 0.7)",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: "#EFF4F8",
    fontFamily: "DMSans_400Regular",
    fontSize: 16,
  },
  inputFocused: {
    borderColor: "#2563EB",
  },
  inputWithToggle: {
    paddingRight: 48,
  },
  toggle: {
    position: "absolute",
    right: 12,
    top: "50%",
    marginTop: -10,
  },
  status: {
    marginTop: -8,
  },
  error: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: "#fca5a5",
    marginTop: 4,
  },
});
