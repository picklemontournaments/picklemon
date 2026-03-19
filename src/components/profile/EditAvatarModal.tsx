import React, { useState, useEffect, useCallback, forwardRef, useImperativeHandle } from "react";
import {
  View,
  Text,
  TextInput,
  Modal,
  Pressable,
  Platform,
  KeyboardAvoidingView,
  Image,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/Button";
import { SelectDropdown } from "../SelectDropdown";
import {
  generateTrainerSprite,
  getStoredPixelLabKey,
  setStoredPixelLabKey,
  type AvatarGender,
} from "../../lib/avatarGeneration";
import { uploadTrainerSprites } from "../../lib/uploadTrainerSprites";

export interface EditAvatarModalRef {
  open: () => void;
  close: () => void;
}

export interface EditAvatarModalProps {
  onSaved?: () => void;
  /** Controlled: when provided, modal visibility is controlled by parent */
  visible?: boolean;
  onClose?: () => void;
}

const GENDER_OPTIONS: { value: AvatarGender; label: string }[] = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "neutral", label: "Neutral" },
];

export const EditAvatarModal = forwardRef<EditAvatarModalRef, EditAvatarModalProps>(
  function EditAvatarModal({ onSaved, visible: controlledVisible, onClose }, ref) {
    const { updateProfile, currentUser } = useAuth();
    const [internalVisible, setInternalVisible] = useState(false);
    const isControlled = controlledVisible !== undefined;
    const visible = isControlled ? controlledVisible : internalVisible;
    const [gender, setGender] = useState<AvatarGender | null>("neutral");
    const [description, setDescription] = useState("");
    const [generating, setGenerating] = useState(false);
    const [previewSpriteUrls, setPreviewSpriteUrls] = useState<Record<string, string> | null>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [pixelLabKey, setPixelLabKey] = useState("");
    const [showApiKeySection, setShowApiKeySection] = useState(false);
    const [previewImageError, setPreviewImageError] = useState(false);

    const closeModal = useCallback(() => {
      setPreviewSpriteUrls(null);
      setError(null);
      if (isControlled) {
        onClose?.();
      } else {
        setInternalVisible(false);
      }
    }, [isControlled, onClose]);

    useEffect(() => {
      if (visible) {
        setPreviewSpriteUrls(null);
        setError(null);
        setPreviewImageError(false);
        getStoredPixelLabKey().then((k) => setPixelLabKey(k ?? ""));
      }
    }, [visible]);

    useImperativeHandle(ref, () => ({
      open: () => {
        if (!isControlled) {
          setInternalVisible(true);
        }
      },
      close: closeModal,
    }), [isControlled, onClose, closeModal]);

    const handleGenerate = async () => {
      setGenerating(true);
      setError(null);
      setPreviewSpriteUrls(null);
      setPreviewImageError(false);
      try {
        const result = await generateTrainerSprite(
          {
            gender: gender ?? "neutral",
            description: description.trim() || undefined,
          },
          pixelLabKey || undefined
        );
        setPreviewSpriteUrls(result.spriteUrls || null);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to generate avatar. Please try again.";
        const isAuthError = /unauthenticated|sign in|auth|session expired/i.test(msg);
        if (isAuthError) {
          setError("Session expired. Sign out and back in, or add your PixelLab API key below to bypass.");
          setShowApiKeySection(true);
        } else {
          setError(msg);
        }
      } finally {
        setGenerating(false);
      }
    };

    const hasPreview = previewSpriteUrls && Object.keys(previewSpriteUrls).length > 0;

    const handleSaveSprite = async () => {
      if (!hasPreview || !previewSpriteUrls || !currentUser?.uid) return;
      setSaving(true);
      setError(null);
      try {
        const storageUrls = await uploadTrainerSprites(currentUser.uid, previewSpriteUrls);
        await updateProfile({ trainerSpriteUrls: storageUrls });
        closeModal();
        onSaved?.();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to save trainer sprite. Please try again.");
      } finally {
        setSaving(false);
      }
    };

    const handleClose = () => closeModal();

    const content = (
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, minHeight: 350 }}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 24, paddingBottom: 48 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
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
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 24,
            }}
          >
            <Text
              style={{
                fontFamily: "Exo2_700Bold",
                fontSize: 18,
                color: "#F5F9FF",
              }}
            >
              Create Trainer Sprite
            </Text>
            <Pressable onPress={handleClose} hitSlop={12}>
              <Text
                style={{
                  fontFamily: "DMSans_500Medium",
                  fontSize: 14,
                  color: "#8A9DB8",
                }}
              >
                Cancel
              </Text>
            </Pressable>
          </View>

          {!hasPreview ? (
            <>
              <SelectDropdown
                label="Gender"
                value={gender}
                options={GENDER_OPTIONS}
                onSelect={setGender}
                placeholder="Select gender"
              />
              <Text
                style={{
                  fontFamily: "DMSans_400Regular",
                  fontSize: 13,
                  color: "#8A9DB8",
                  marginBottom: 8,
                }}
              >
                Description (optional)
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="e.g. blonde hair, blue jacket"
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
                  marginBottom: 24,
                }}
              />

              <Pressable
                onPress={() => setShowApiKeySection((s) => !s)}
                style={{ marginBottom: 16 }}
              >
                <Text
                  style={{
                    fontFamily: "DMSans_500Medium",
                    fontSize: 13,
                    color: "#5BA8DB",
                  }}
                >
                  {showApiKeySection ? "Hide" : "Having session issues?"} Use your own PixelLab API key
                </Text>
              </Pressable>

              {showApiKeySection && (
                <View style={{ marginBottom: 24 }}>
                  <Text
                    style={{
                      fontFamily: "DMSans_400Regular",
                      fontSize: 13,
                      color: "#8A9DB8",
                      marginBottom: 8,
                    }}
                  >
                    PixelLab API key (optional, from pixellab.ai/account)
                  </Text>
                  <TextInput
                    value={pixelLabKey}
                    onChangeText={setPixelLabKey}
                    placeholder="Leave empty to use app account"
                    placeholderTextColor="#445060"
                    secureTextEntry
                    autoCapitalize="none"
                    autoCorrect={false}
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
                  <Pressable
                    onPress={async () => {
                      await setStoredPixelLabKey(pixelLabKey || null);
                    }}
                    style={{ marginTop: 8 }}
                  >
                    <Text
                      style={{
                        fontFamily: "DMSans_500Medium",
                        fontSize: 12,
                        color: "#8A9DB8",
                      }}
                    >
                      Save key for next time
                    </Text>
                  </Pressable>
                </View>
              )}

              {generating && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 12,
                    paddingVertical: 24,
                    marginBottom: 16,
                  }}
                >
                  <ActivityIndicator size="small" color="#5BA8DB" />
                  <Text
                    style={{
                      fontFamily: "DMSans_400Regular",
                      fontSize: 14,
                      color: "#8A9DB8",
                    }}
                  >
                    Creating your sprite… (2–5 min)
                  </Text>
                </View>
              )}

              {!generating && (
                <Button
                  variant="gold"
                  fullWidth
                  onPress={handleGenerate}
                  disabled={!gender}
                >
                  Generate trainer sprite
                </Button>
              )}
            </>
          ) : (
            <>
              <View
                style={{
                  alignItems: "center",
                  marginBottom: 24,
                }}
              >
                <View
                  style={{
                    // Keep an exact 1x sprite preview size to avoid interpolation blur.
                    width: 128,
                    height: 128,
                    overflow: "hidden",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Image
                    source={{ uri: previewSpriteUrls!.south ?? previewSpriteUrls!.north ?? Object.values(previewSpriteUrls!)[0] }}
                    style={{
                      width: "100%",
                      height: "100%",
                      ...(Platform.OS === "web" ? ({ imageRendering: "pixelated" } as any) : {}),
                    }}
                    resizeMode="contain"
                    onError={() => setPreviewImageError(true)}
                    onLoad={() => setPreviewImageError(false)}
                  />
                </View>
                <Text
                  style={{
                    fontFamily: "DMSans_400Regular",
                    fontSize: 13,
                    color: "#8A9DB8",
                    marginTop: 12,
                  }}
                >
                  {previewImageError ? "Image failed to load (URL may be expired)" : "Your trainer sprite (8 directions)"}
                </Text>
              </View>
              <Button
                variant="gold"
                fullWidth
                onPress={handleSaveSprite}
                loading={saving}
                disabled={saving}
              >
                Save trainer sprite
              </Button>
              <Pressable
                onPress={() => setPreviewSpriteUrls(null)}
                style={{
                  marginTop: 12,
                  paddingVertical: 12,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    fontFamily: "DMSans_500Medium",
                    fontSize: 14,
                    color: "#8A9DB8",
                  }}
                >
                  Generate another
                </Text>
              </Pressable>
            </>
          )}

          {error && (
            <View
              style={{
                backgroundColor: "rgba(127, 29, 29, 0.3)",
                borderWidth: 1,
                borderColor: "rgba(239, 68, 68, 0.4)",
                borderRadius: 12,
                padding: 12,
                marginTop: 16,
              }}
            >
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#fca5a5" }}>
                {error}
              </Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    );

    return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={handleClose}
      >
        <Pressable
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-end",
          }}
          onPress={handleClose}
        >
        <Pressable
          style={{
            backgroundColor: "#0B1A33",
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            height: "92%",
            minHeight: 450,
          }}
          onPress={(e) => e.stopPropagation()}
        >
          {content}
        </Pressable>
        </Pressable>
      </Modal>
    );
  }
);
