import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  Pressable,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Plus, Trash2, Image as ImageIcon } from "lucide-react-native";
import { AuthFormField } from "./auth";
import { Button } from "./ui";
import { SelectDropdown } from "./SelectDropdown";
import { CalendarPicker } from "./CalendarPicker";
import { TimePicker } from "./TimePicker";
import type {
  Bracket,
  BracketDivision,
  BracketFormat,
  BracketLevel,
  BracketFormatType,
  BracketPrize,
  PrizeItem,
} from "../types";

const MAX_PRIZE_ITEMS = 4;

function PrizeSection({
  label,
  items,
  onChange,
}: {
  label: string;
  items: PrizeItem[];
  onChange: (items: PrizeItem[]) => void;
}) {
  const addItem = () => {
    if (items.length < MAX_PRIZE_ITEMS) {
      onChange([...items, { name: "" }]);
    }
  };
  const removeItem = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };
  const updateItem = (idx: number, name: string) => {
    onChange(items.map((p, i) => (i === idx ? { ...p, name } : p)));
  };

  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontFamily: "DMSans_500Medium", fontSize: 13, color: "#8A9DB8", marginBottom: 8 }}>
        {label}
      </Text>
      {items.map((item, idx) => (
        <View
          key={idx}
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            gap: 8,
            marginBottom: 8,
          }}
        >
          <View style={{ flex: 1 }}>
            <AuthFormField
              label=""
              value={item.name}
              onChangeText={(v) => updateItem(idx, v)}
              placeholder="e.g. Pokemon booster pack"
            />
          </View>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 12,
              backgroundColor: "#112652",
              borderWidth: 1,
              borderColor: "rgba(17, 38, 82, 0.5)",
              borderStyle: "dashed",
              alignItems: "center",
              justifyContent: "center",
              marginTop: 8,
            }}
          >
            <ImageIcon size={20} color="#445060" />
            <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 9, color: "#445060", marginTop: 2 }}>
              Image
            </Text>
          </View>
          <Pressable onPress={() => removeItem(idx)} hitSlop={8} style={{ padding: 4, marginTop: 8 }}>
            <Trash2 size={18} color="#f87171" />
          </Pressable>
        </View>
      ))}
      {items.length < MAX_PRIZE_ITEMS && (
        <Pressable
          onPress={addItem}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingVertical: 10,
            paddingHorizontal: 12,
            borderWidth: 1,
            borderColor: "rgba(91, 168, 219, 0.4)",
            borderStyle: "dashed",
            borderRadius: 12,
          }}
        >
          <Plus size={18} color="#5BA8DB" />
          <Text style={{ fontFamily: "DMSans_500Medium", fontSize: 13, color: "#5BA8DB" }}>
            Add prize item
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const DIVISIONS: { value: BracketDivision; label: string }[] = [
  { value: "mens", label: "Men's" },
  { value: "womens", label: "Women's" },
  { value: "mixed", label: "Mixed" },
];

const FORMATS: { value: BracketFormat; label: string }[] = [
  { value: "singles", label: "Singles" },
  { value: "doubles", label: "Doubles" },
  { value: "teams", label: "Teams" },
];

const LEVELS: { value: BracketLevel; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "competitive", label: "Competitive" },
  { value: "pro", label: "Pro" },
];

const BRACKET_FORMATS: { value: BracketFormatType; label: string }[] = [
  { value: "single-elimination", label: "Single Elimination" },
  { value: "double-elimination", label: "Double Elimination" },
  { value: "round-robin", label: "Round Robin" },
];

export type BracketFormData = Omit<Bracket, "id"> & {
  id?: string;
  date?: Date | { seconds: number };
};

const emptyBracket = (): BracketFormData => ({
  name: "",
  division: "mixed",
  format: "singles",
  playerCount: 16,
  level: "intermediate",
  bracketFormat: "single-elimination",
  cost: 0,
});

export interface BracketFormModalProps {
  visible: boolean;
  bracket: BracketFormData | null;
  title: string;
  onSave: (bracket: BracketFormData) => void;
  onClose: () => void;
  onDelete?: () => void;
}

export function BracketFormModal({
  visible,
  bracket,
  title,
  onSave,
  onClose,
  onDelete,
}: BracketFormModalProps) {
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const modalHeight = Math.min(screenHeight * 0.9, 640);
  const [name, setName] = useState("");
  const [division, setDivision] = useState<BracketDivision>("mixed");
  const [format, setFormat] = useState<BracketFormat>("singles");
  const [playerCount, setPlayerCount] = useState(16);
  const [level, setLevel] = useState<BracketLevel>("intermediate");
  const [bracketFormat, setBracketFormat] = useState<BracketFormatType>("single-elimination");
  const [cost, setCost] = useState(0);
  const [date, setDate] = useState<Date | null>(null);
  const [startTime, setStartTime] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [prizesFirst, setPrizesFirst] = useState<PrizeItem[]>([]);
  const [prizesSecond, setPrizesSecond] = useState<PrizeItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible && bracket) {
      setName(bracket.name ?? "");
      setDivision(bracket.division ?? "mixed");
      setFormat(bracket.format ?? "singles");
      setPlayerCount(bracket.playerCount ?? 16);
      setLevel(bracket.level ?? "intermediate");
      setBracketFormat(bracket.bracketFormat ?? "single-elimination");
      setCost(bracket.cost ?? 0);
      setDate(
        bracket.date
          ? bracket.date instanceof Date
            ? bracket.date
            : new Date((bracket.date as { seconds: number }).seconds * 1000)
          : null
      );
      setStartTime(bracket.startTime ?? "");
      const p1 = bracket.prizes?.find((p) => p.placement === 1)?.items ?? [];
      const p2 = bracket.prizes?.find((p) => p.placement === 2)?.items ?? [];
      setPrizesFirst(p1.length ? p1 : []);
      setPrizesSecond(p2.length ? p2 : []);
      setError(null);
    } else if (visible && !bracket) {
      const empty = emptyBracket();
      setName(empty.name);
      setDivision(empty.division);
      setFormat(empty.format);
      setPlayerCount(empty.playerCount);
      setLevel(empty.level);
      setBracketFormat(empty.bracketFormat);
      setCost(empty.cost);
      setDate(null);
      setStartTime("");
      setPrizesFirst([]);
      setPrizesSecond([]);
      setError(null);
    }
  }, [visible, bracket]);

  const handleSave = () => {
    setError(null);
    if (!name.trim()) {
      setError("Bracket name is required.");
      return;
    }
    if (playerCount < 2) {
      setError("Player count must be at least 2.");
      return;
    }
    if (cost < 0) {
      setError("Cost cannot be negative.");
      return;
    }
    const prizes: BracketPrize[] = [];
    if (prizesFirst.length > 0) {
      prizes.push({
        placement: 1,
        items: prizesFirst.filter((p) => p.name.trim()).map((p) => ({ name: p.name.trim(), imageUrl: p.imageUrl })),
      });
    }
    if (prizesSecond.length > 0) {
      prizes.push({
        placement: 2,
        items: prizesSecond.filter((p) => p.name.trim()).map((p) => ({ name: p.name.trim(), imageUrl: p.imageUrl })),
      });
    }
    onSave({
      id: bracket?.id,
      name: name.trim(),
      division,
      format,
      playerCount,
      level,
      bracketFormat,
      cost,
      ...(date && { date }),
      ...(startTime.trim() && { startTime: startTime.trim() }),
      ...(prizes.length > 0 && { prizes }),
    });
    onClose();
  };

  const handleDelete = () => {
    onDelete?.();
    onClose();
  };

  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <Pressable
        style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" }}
        onPress={onClose}
      >
        <Pressable
          style={{
            backgroundColor: "#0B1A33",
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            paddingBottom: insets.bottom + 24,
            paddingHorizontal: 16,
            height: modalHeight,
          }}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={{ alignItems: "center", paddingVertical: 12 }}>
            <View style={{ width: 40, height: 4, backgroundColor: "#445060", borderRadius: 2 }} />
          </View>

          <Text
            style={{
              fontFamily: "Exo2_700Bold",
              fontSize: 18,
              color: "#F5F9FF",
              marginBottom: 16,
            }}
          >
            {title}
          </Text>

          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={{ flex: 1, minHeight: 0 }}
          >
            <ScrollView
              showsVerticalScrollIndicator={true}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: 8 }}
            >
              <AuthFormField
                label="Bracket Name"
                value={name}
                onChangeText={setName}
                placeholder="e.g. Men's 4.0 Singles"
              />
              <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#8A9DB8", marginBottom: 8 }}>
                Date (optional)
              </Text>
              <Pressable
                onPress={() => setShowDatePicker(true)}
                style={{
                  backgroundColor: "#112652",
                  borderWidth: 1.5,
                  borderColor: "rgba(69, 80, 96, 0.7)",
                  borderRadius: 12,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  marginBottom: 16,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Text
                  style={{
                    fontFamily: "DMSans_400Regular",
                    fontSize: 16,
                    color: date ? "#EFF4F8" : "#8A9DB8",
                  }}
                >
                  {date
                    ? date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                    : "Select date"}
                </Text>
                <Text style={{ color: "#5BA8DB", fontSize: 18 }}>▾</Text>
              </Pressable>
              <CalendarPicker
                value={date}
                onSelect={setDate}
                visible={showDatePicker}
                onClose={() => setShowDatePicker(false)}
              />
              <TimePicker
                value={startTime}
                onChange={setStartTime}
                label="Start Time (optional)"
                placeholder="Select time"
              />
              <SelectDropdown
                label="Division"
                value={division}
                options={DIVISIONS}
                onSelect={setDivision}
              />
              <SelectDropdown
                label="Format"
                value={format}
                options={FORMATS}
                onSelect={setFormat}
              />
              <AuthFormField
                label="Player Count"
                value={String(playerCount)}
                onChangeText={(v) => setPlayerCount(parseInt(v, 10) || 0)}
                placeholder="16"
                keyboardType="number-pad"
              />
              <SelectDropdown
                label="Level"
                value={level}
                options={LEVELS}
                onSelect={setLevel}
              />
              <SelectDropdown
                label="Bracket Format"
                value={bracketFormat}
                options={BRACKET_FORMATS}
                onSelect={setBracketFormat}
              />
              <AuthFormField
                label="Cost ($)"
                value={cost > 0 ? String(cost) : ""}
                onChangeText={(v) => setCost(parseFloat(v) || 0)}
                placeholder="0"
                keyboardType="decimal-pad"
              />

              <Text
                style={{
                  fontFamily: "Exo2_700Bold",
                  fontSize: 14,
                  color: "#5BA8DB",
                  marginTop: 8,
                  marginBottom: 12,
                }}
              >
                Prizes (optional)
              </Text>

              <PrizeSection
                label="First Place"
                items={prizesFirst}
                onChange={setPrizesFirst}
              />
              <PrizeSection
                label="Second Place"
                items={prizesSecond}
                onChange={setPrizesSecond}
              />

              {error && (
                <View
                  style={{
                    backgroundColor: "rgba(127, 29, 29, 0.3)",
                    borderWidth: 1,
                    borderColor: "rgba(239, 68, 68, 0.4)",
                    borderRadius: 12,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    marginBottom: 16,
                  }}
                >
                  <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#fca5a5" }}>
                    {error}
                  </Text>
                </View>
              )}
            </ScrollView>

            <View style={{ marginTop: 16, gap: 12 }}>
              <Button variant="gold" fullWidth onPress={handleSave}>
                Save Bracket
              </Button>
              {onDelete && (
                <Pressable
                  onPress={handleDelete}
                  style={{
                    paddingVertical: 12,
                    alignItems: "center",
                  }}
                >
                  <Text style={{ fontFamily: "DMSans_500Medium", fontSize: 14, color: "#f87171" }}>
                    Delete Bracket
                  </Text>
                </Pressable>
              )}
            </View>
          </KeyboardAvoidingView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
