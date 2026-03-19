import React, { useRef, useState } from "react";
import { View, Platform, Pressable, Text } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { LogOut } from "lucide-react-native";
import { useAuth } from "../../src/context/AuthContext";
import { TrainerProfileView } from "../../src/components/profile/TrainerProfileView";
import { EditProfileSheet } from "../../src/components/profile/EditProfileSheet";
import { EditAvatarModal } from "../../src/components/profile/EditAvatarModal";
import type { EditProfileSheetRef } from "../../src/components/profile/EditProfileSheet";

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { trainerProfile, signOut } = useAuth();
  const editSheetRef = useRef<EditProfileSheetRef>(null);
  const [editAvatarVisible, setEditAvatarVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 400));
    setRefreshing(false);
  };

  if (!trainerProfile) return null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0B1A33" }}>
      <View
        style={{
          flex: 1,
          ...(Platform.OS === "web" && { maxWidth: 768, alignSelf: "center", width: "100%" }),
        }}
      >
        <TrainerProfileView
          trainer={trainerProfile}
          isOwnProfile
          onEditPress={() => editSheetRef.current?.open()}
          onCreateSpritePress={() => setEditAvatarVisible(true)}
          onRefresh={onRefresh}
          refreshing={refreshing}
          contentTopPadding={insets.top + 8}
          footer={
            <Pressable
              onPress={async () => {
                await signOut();
                router.replace("/");
              }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                marginTop: 24,
                marginBottom: 24,
                paddingVertical: 12,
                paddingHorizontal: 16,
              }}
            >
              <LogOut size={18} color="#8A9DB8" />
              <Text
                style={{
                  fontFamily: "DMSans_500Medium",
                  fontSize: 14,
                  color: "#8A9DB8",
                }}
              >
                Sign out
              </Text>
            </Pressable>
          }
        />
      </View>
      <EditProfileSheet ref={editSheetRef} onEditAvatarPress={() => setEditAvatarVisible(true)} />
      <EditAvatarModal visible={editAvatarVisible} onClose={() => setEditAvatarVisible(false)} />
    </SafeAreaView>
  );
}
