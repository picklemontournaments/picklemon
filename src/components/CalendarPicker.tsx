import React, { useState, useMemo } from "react";
import { View, Text, Pressable, Modal } from "react-native";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface CalendarPickerProps {
  value: Date | null;
  onSelect: (date: Date) => void;
  visible: boolean;
  onClose: () => void;
}

export function CalendarPicker({ value, onSelect, visible, onClose }: CalendarPickerProps) {
  const initial = value ?? new Date();
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  const { days, firstDayOfWeek } = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const last = new Date(viewYear, viewMonth + 1, 0);
    const firstDayOfWeek = first.getDay(); // 0 = Sunday
    const daysInMonth = last.getDate();
    const prevMonth = new Date(viewYear, viewMonth, 0);
    const daysInPrevMonth = prevMonth.getDate();

    const days: { date: Date; isCurrentMonth: boolean }[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      const d = new Date(viewYear, viewMonth - 1, daysInPrevMonth - firstDayOfWeek + i + 1);
      days.push({ date: d, isCurrentMonth: false });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ date: new Date(viewYear, viewMonth, i), isCurrentMonth: true });
    }
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ date: new Date(viewYear, viewMonth + 1, i), isCurrentMonth: false });
    }
    return { days };
  }, [viewYear, viewMonth]);

  const isSameDay = (a: Date, b: Date | null) =>
    b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  const goPrev = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNext = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <Modal transparent animationType="slide" visible={visible}>
      <Pressable
        style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" }}
        onPress={onClose}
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

          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <Pressable onPress={goPrev} hitSlop={12} style={{ padding: 8 }}>
              <Text style={{ color: "#5BA8DB", fontSize: 18 }}>‹</Text>
            </Pressable>
            <Text style={{ fontFamily: "DMSans_500Medium", fontSize: 16, color: "#F5F9FF" }}>
              {MONTHS[viewMonth]} {viewYear}
            </Text>
            <Pressable onPress={goNext} hitSlop={12} style={{ padding: 8 }}>
              <Text style={{ color: "#5BA8DB", fontSize: 18 }}>›</Text>
            </Pressable>
          </View>

          <View style={{ flexDirection: "row", marginBottom: 8 }}>
            {DAYS.map((d) => (
              <View key={d} style={{ flex: 1, alignItems: "center" }}>
                <Text style={{ fontFamily: "DMSans_500Medium", fontSize: 12, color: "#8A9DB8" }}>{d}</Text>
              </View>
            ))}
          </View>

          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {days.map(({ date, isCurrentMonth }, i) => (
              <Pressable
                key={i}
                onPress={() => onSelect(date)}
                style={{
                  width: "14.28%",
                  aspectRatio: 1,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: isSameDay(date, value) ? "#2563EB" : "transparent",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "DMSans_500Medium",
                      fontSize: 14,
                      color: isCurrentMonth
                        ? isSameDay(date, value)
                          ? "#F5F9FF"
                          : "#EFF4F8"
                        : "#445060",
                    }}
                  >
                    {date.getDate()}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>

          <View style={{ flexDirection: "row", gap: 12, marginTop: 20 }}>
            <Pressable
              onPress={onClose}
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
              onPress={onClose}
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
  );
}
