import React, { useState, useEffect, forwardRef, useImperativeHandle, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  Modal,
  Pressable,
  Platform,
  KeyboardAvoidingView,
  Image,
  Alert,
} from "react-native";
import BottomSheet, { BottomSheetBackdrop, BottomSheetView } from "@gorhom/bottom-sheet";
import { Sparkles, Camera } from "lucide-react-native";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/Button";
import { uploadProfilePhoto } from "../../lib/uploadProfilePhoto";


const BIO_MAX = 140;

export interface EditProfileSheetRef {
  open: () => void;
  close: () => void;
}

export interface EditProfileSheetProps {
  onSaved?: () => void;
  onEditAvatarPress?: () => void;
}

export const EditProfileSheet = forwardRef<EditProfileSheetRef, EditProfileSheetProps>(
  function EditProfileSheet({ onSaved, onEditAvatarPress }, ref) {
    const { trainerProfile, updateProfile, checkTrainerNameAvailable, currentUser } = useAuth();
    const bottomSheetRef = useRef<BottomSheet>(null);
    const [trainerName, setTrainerName] = useState("");
    const [bio, setBio] = useState("");
    const [location, setLocation] = useState("");
    const [loading, setLoading] = useState(false);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [nameAvailable, setNameAvailable] = useState<boolean | null>(null);
    const [modalVisible, setModalVisible] = useState(false);

    useEffect(() => {
      if (trainerProfile) {
        setTrainerName(trainerProfile.trainerName ?? "");
        setBio(trainerProfile.bio ?? "");
        setLocation(trainerProfile.location ?? "");
      }
    }, [trainerProfile]);

    useEffect(() => {
      if (!trainerName.trim() || trainerName.length < 2) {
        setNameAvailable(null);
        return;
      }
      const check = async () => {
        const ok = await checkTrainerNameAvailable(trainerName.trim(), currentUser?.uid ?? undefined);
        setNameAvailable(ok);
      };
      const t = setTimeout(check, 500);
      return () => clearTimeout(t);
    }, [trainerName, checkTrainerNameAvailable, currentUser?.uid]);

    useImperativeHandle(ref, () => ({
      open: () => {
        if (Platform.OS === "web") {
          setModalVisible(true);
        } else {
          bottomSheetRef.current?.expand();
        }
      },
      close: () => {
        if (Platform.OS === "web") {
          setModalVisible(false);
        } else {
          bottomSheetRef.current?.close();
        }
      },
    }));

    const handleSave = async () => {
      if (!trainerProfile) return;
      if (trainerName.trim().length < 2) {
        setError("Trainer name must be at least 2 characters.");
        return;
      }
      if (nameAvailable === false) {
        setError("That trainer name is already taken.");
        return;
      }
      setLoading(true);
      setError(null);
      try {
        await updateProfile({
          trainerName: trainerName.trim(),
          bio: bio.trim() || undefined,
          location: location.trim() || undefined,
        });
        if (Platform.OS === "web") {
          setModalVisible(false);
        } else {
          bottomSheetRef.current?.close();
        }
        onSaved?.();
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to save profile. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    const renderBackdrop = (props: any) => (
      <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} />
    );

    const content = (
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <View style={{ padding: 24, paddingBottom: 48 }}>
          {Platform.OS === "web" && (
            <View
              style={{
                width: 40,
                height: 4,
                backgroundColor: "#445060",
                borderRadius: 2,
                alignSelf: "center",
                marginBottom: 24,
              }}
            />
          )}
          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 18,
              color: "#F5F9FF",
              marginBottom: 24,
            }}
          >
            Edit Profile
          </Text>

          <Text style={{ fontFamily: "DMSans_500Medium", fontSize: 13, color: "#8A9DB8", marginBottom: 8 }}>
            Trainer Name
          </Text>
          <TextInput
            value={trainerName}
            onChangeText={setTrainerName}
            placeholder="Your trainer name"
            placeholderTextColor="#445060"
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: 14,
              color: "#F5F9FF",
              backgroundColor: "#060F1E",
              borderWidth: 1,
              borderColor: nameAvailable === false ? "rgba(239, 68, 68, 0.5)" : "rgba(17, 38, 82, 0.5)",
              borderRadius: 12,
              padding: 12,
            }}
          />
          {nameAvailable === true && (
            <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 12, color: "#5BA8DB", marginTop: 4 }}>
              ✓ Available
            </Text>
          )}
          {nameAvailable === false && (
            <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 12, color: "#f87171", marginTop: 4 }}>
              ✗ That name is already taken
            </Text>
          )}

          <Text style={{ fontFamily: "DMSans_500Medium", fontSize: 13, color: "#8A9DB8", marginBottom: 8, marginTop: 16 }}>
            Bio
          </Text>
          <TextInput
            value={bio}
            onChangeText={setBio}
            placeholder="Tell other trainers about yourself..."
            placeholderTextColor="#445060"
            multiline
            maxLength={BIO_MAX + 1}
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: 14,
              color: "#F5F9FF",
              backgroundColor: "#060F1E",
              borderWidth: 1,
              borderColor: "rgba(17, 38, 82, 0.5)",
              borderRadius: 12,
              padding: 12,
              minHeight: 80,
              textAlignVertical: "top",
            }}
          />
          <Text
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: 11,
              color: bio.length > BIO_MAX ? "#f87171" : "#8A9DB8",
              textAlign: "right",
              marginTop: 4,
            }}
          >
            {bio.length}/{BIO_MAX}
          </Text>

          <Text
            style={{
              fontFamily: "DMSans_500Medium",
              fontSize: 13,
              color: "#8A9DB8",
              marginBottom: 8,
              marginTop: 16,
            }}
          >
            Location
          </Text>
          <TextInput
            value={location}
            onChangeText={setLocation}
            placeholder="City, State"
            placeholderTextColor="#445060"
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: 14,
              color: "#F5F9FF",
              backgroundColor: "#060F1E",
              borderWidth: 1,
              borderColor: "rgba(17, 38, 82, 0.5)",
              borderRadius: 12,
              padding: 12,
            }}
          />

          <Text
            style={{
              fontFamily: "DMSans_500Medium",
              fontSize: 13,
              color: "#8A9DB8",
              marginBottom: 12,
              marginTop: 16,
            }}
          >
            Profile photo
          </Text>
          <View style={{ alignItems: "center", marginBottom: 16 }}>
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                overflow: "hidden",
                borderWidth: 2,
                borderColor: "#5BA8DB",
                backgroundColor: "#112652",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {trainerProfile?.avatarUrl &&
               !trainerProfile.avatarUrl.includes("pixellab") &&
               !(
                 trainerProfile.trainerSpriteUrls &&
                 Object.values(trainerProfile.trainerSpriteUrls).includes(trainerProfile.avatarUrl)
               ) ? (
                <Image
                  key={trainerProfile.avatarUrl}
                  source={{ uri: trainerProfile.avatarUrl }}
                  style={{ width: 80, height: 80 }}
                  resizeMode="cover"
                />
              ) : (
                <Text
                  style={{
                    fontFamily: "Exo2_900Black",
                    fontSize: 24,
                    color: "#5BA8DB",
                  }}
                >
                  {(trainerProfile?.trainerName ?? "?").substring(0, 2).toUpperCase()}
                </Text>
              )}
            </View>
          </View>
          <Pressable
            onPress={async () => {
              if (!currentUser?.uid) return;
              setUploadingPhoto(true);
              setError(null);
              try {
                let uri: string;
                if (Platform.OS === "web") {
                  uri = await new Promise<string>((resolve, reject) => {
                    const input = document.createElement("input");
                    input.type = "file";
                    input.accept = "image/*";
                    input.onchange = () => {
                      const file = input.files?.[0];
                      if (!file) {
                        reject(new Error("Canceled"));
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () => resolve(reader.result as string);
                      reader.onerror = () => reject(new Error("Failed to read file"));
                      reader.readAsDataURL(file);
                    };
                    input.click();
                  });
                  if (!uri) return;
                } else {
                  const mod = await import("expo-image-picker");
                  const requestPerms = mod.requestMediaLibraryPermissionsAsync ?? mod.default?.requestMediaLibraryPermissionsAsync;
                  const launchLibrary = mod.launchImageLibraryAsync ?? mod.default?.launchImageLibraryAsync;
                  if (!launchLibrary) {
                    setError("Image picker not available. Try rebuilding the app.");
                    return;
                  }
                  if (requestPerms) {
                    const { status } = await requestPerms();
                    if (status !== "granted") {
                      Alert.alert("Permission needed", "Allow photo library access to change your profile photo.");
                      return;
                    }
                  }
                  const result = await launchLibrary({
                    mediaTypes: ["images"],
                    allowsEditing: true,
                    aspect: [1, 1],
                    quality: 0.8,
                  });
                  if (result.canceled || !result.assets?.[0]?.uri) return;
                  uri = result.assets[0].uri;
                }
                const url = await uploadProfilePhoto(
                  currentUser.uid,
                  uri.startsWith("data:") ? (await (await fetch(uri)).blob()) : uri
                );
                await updateProfile({ avatarUrl: url });
                onSaved?.();
              } catch (err) {
                const msg = err instanceof Error ? err.message : "Failed to upload photo.";
                if (
                  msg.includes("ExponentImagePicker") ||
                  msg.includes("native module") ||
                  msg.includes("Rebuild required")
                ) {
                  Alert.alert(
                    "Rebuild required",
                    "The image picker needs a fresh native build. Stop the app, then run:\n\ncd apps/mobile\nnpx expo prebuild --clean\nnpx expo run:ios"
                  );
                } else if (msg !== "Canceled") {
                  setError(msg);
                }
              } finally {
                setUploadingPhoto(false);
              }
            }}
            disabled={uploadingPhoto}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginBottom: 12,
              paddingVertical: 8,
              paddingHorizontal: 12,
              backgroundColor: "rgba(91, 168, 219, 0.12)",
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "rgba(91, 168, 219, 0.3)",
            }}
          >
            <Camera size={18} color="#5BA8DB" />
            <Text
              style={{
                fontFamily: "DMSans_500Medium",
                fontSize: 14,
                color: "#5BA8DB",
              }}
            >
              {uploadingPhoto ? "Uploading…" : "Change profile photo"}
            </Text>
          </Pressable>

          <Text
            style={{
              fontFamily: "DMSans_500Medium",
              fontSize: 13,
              color: "#8A9DB8",
              marginBottom: 8,
              marginTop: 8,
            }}
          >
            Trainer sprite
          </Text>
          <Pressable
            onPress={() => onEditAvatarPress?.()}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginBottom: 16,
              paddingVertical: 8,
              paddingHorizontal: 12,
              backgroundColor: "rgba(91, 168, 219, 0.12)",
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "rgba(91, 168, 219, 0.3)",
            }}
          >
            <Sparkles size={18} color="#5BA8DB" />
            <Text
              style={{
                fontFamily: "DMSans_500Medium",
                fontSize: 14,
                color: "#5BA8DB",
              }}
            >
              Create Trainer Sprite
            </Text>
          </Pressable>

          {error && (
            <View
              style={{
                backgroundColor: "rgba(127, 29, 29, 0.3)",
                borderWidth: 1,
                borderColor: "rgba(239, 68, 68, 0.4)",
                borderRadius: 12,
                padding: 12,
                marginBottom: 16,
              }}
            >
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#fca5a5" }}>
                {error}
              </Text>
            </View>
          )}

          <Button
            variant="gold"
            fullWidth
            onPress={handleSave}
            loading={loading}
            disabled={bio.length > BIO_MAX || trainerName.trim().length < 2 || nameAvailable === false}
          >
            Save Changes
          </Button>
        </View>
      </KeyboardAvoidingView>
    );

    if (Platform.OS === "web") {
      return (
        <Modal
          visible={modalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}
        >
          <Pressable
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.5)",
              justifyContent: "flex-end",
            }}
            onPress={() => setModalVisible(false)}
          >
            <Pressable
              style={{
                backgroundColor: "#0B1A33",
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
                maxHeight: "90%",
              }}
              onPress={(e) => e.stopPropagation()}
            >
              {content}
            </Pressable>
          </Pressable>
        </Modal>
      );
    }

    return (
      <BottomSheet
        ref={bottomSheetRef}
        index={-1}
        snapPoints={["85%"]}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: "#0B1A33" }}
        handleIndicatorStyle={{ backgroundColor: "#445060" }}
      >
        <BottomSheetView style={{ flex: 1 }}>{content}</BottomSheetView>
      </BottomSheet>
    );
  }
);
