import React, { type ReactNode } from "react";
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from "react-native";

interface AuthFormCardProps {
  children: ReactNode;
  isWide?: boolean;
}

export function AuthFormCard({ children, isWide: isWideProp }: AuthFormCardProps) {
  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === "web";
  const isWide = isWideProp ?? (isWeb && width >= 900);

  const content = (
    <View
      style={{
        backgroundColor: "#060F1E",
        borderRadius: 24,
        padding: isWide ? 40 : 32,
        maxWidth: isWide ? 440 : 400,
        width: "100%",
        alignSelf: "center",
        ...(isWeb && {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.25,
          shadowRadius: 20,
          elevation: 10,
        }),
      }}
    >
      {children}
    </View>
  );

  if (isWeb) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 24,
        }}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingVertical: 48,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ScrollView>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 24,
          paddingVertical: 48,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {content}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
