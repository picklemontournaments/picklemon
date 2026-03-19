import React, { useState, useCallback } from "react";
import { View, Text, Pressable, Modal, Platform } from "react-native";
import DateTimePicker, {
  DateTimePickerAndroid,
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";

/**
 * Parses "HH:mm" (24h) to a Date (today at that time).
 */
function parseTimeToDate(time: string): Date {
  const [h = "0", m = "0"] = time.split(":");
  const d = new Date();
  d.setHours(parseInt(h, 10), parseInt(m, 10), 0, 0);
  return d;
}

/**
 * Formats a Date to "HH:mm" (24h) for storage.
 */
function formatDateToTime(d: Date): string {
  const h = d.getHours();
  const m = d.getMinutes();
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * Formats "HH:mm" to 12h AM/PM for display.
 */
export function formatTimeForDisplay(time: string): string {
  if (!time.trim()) return "";
  const [h = "0", m = "0"] = time.split(":");
  const hour = parseInt(h, 10);
  const min = parseInt(m, 10);
  const am = hour < 12;
  const h12 = hour % 12 || 12;
  return `${h12}:${String(min).padStart(2, "0")} ${am ? "AM" : "PM"}`;
}

interface TimePickerProps {
  value: string; // "HH:mm" 24h format
  onChange: (time: string) => void; // "HH:mm" 24h format
  label?: string;
  placeholder?: string;
}

export function TimePicker({
  value,
  onChange,
  label = "Start Time (optional)",
  placeholder = "Select time",
}: TimePickerProps) {
  const [show, setShow] = useState(false);
  const pickerDate = value ? parseTimeToDate(value) : new Date();

  const handleChange = useCallback(
    (event: DateTimePickerEvent, selectedDate?: Date) => {
      if (Platform.OS === "android") {
        setShow(false);
      }
      if (event.type === "set" && selectedDate) {
        onChange(formatDateToTime(selectedDate));
      }
    },
    [onChange]
  );

  const showPicker = () => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: pickerDate,
        mode: "time",
        is24Hour: false, // 12-hour with AM/PM
        onChange: handleChange,
      });
    } else {
      setShow(true);
    }
  };

  return (
    <View style={{ marginBottom: 16 }}>
      <Text
        style={{
          fontFamily: "DMSans_400Regular",
          fontSize: 13,
          color: "#8A9DB8",
          marginBottom: 8,
        }}
      >
        {label}
      </Text>
      <Pressable
        onPress={showPicker}
        style={{
          backgroundColor: "#112652",
          borderWidth: 1.5,
          borderColor: "rgba(69, 80, 96, 0.7)",
          borderRadius: 12,
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          style={{
            fontFamily: "DMSans_400Regular",
            fontSize: 16,
            color: value ? "#EFF4F8" : "#8A9DB8",
          }}
        >
          {value ? formatTimeForDisplay(value) : placeholder}
        </Text>
        <Text style={{ color: "#5BA8DB", fontSize: 18 }}>▾</Text>
      </Pressable>

      {Platform.OS === "ios" && show && (
        <Modal transparent animationType="slide" visible={show}>
          <Pressable
            style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" }}
            onPress={() => setShow(false)}
          >
            <Pressable
              style={{
                backgroundColor: "#0B1A33",
                borderTopLeftRadius: 16,
                borderTopRightRadius: 16,
                paddingBottom: 34,
                paddingHorizontal: 16,
              }}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={{ alignItems: "center", paddingVertical: 12 }}>
                <View style={{ width: 40, height: 4, backgroundColor: "#445060", borderRadius: 2 }} />
              </View>
              <DateTimePicker
                value={pickerDate}
                mode="time"
                display="spinner"
                onChange={handleChange}
                textColor="#F5F9FF"
              />
              <View style={{ flexDirection: "row", gap: 12, marginTop: 16 }}>
                <Pressable
                  onPress={() => setShow(false)}
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    alignItems: "center",
                    borderRadius: 12,
                    backgroundColor: "#112652",
                  }}
                >
                  <Text style={{ fontFamily: "DMSans_500Medium", color: "#8A9DB8" }}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={() => setShow(false)}
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    alignItems: "center",
                    borderRadius: 12,
                    backgroundColor: "#2563EB",
                  }}
                >
                  <Text style={{ fontFamily: "DMSans_500Medium", color: "#F5F9FF" }}>Done</Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      )}
    </View>
  );
}
