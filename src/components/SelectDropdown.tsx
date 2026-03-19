import React, { useState } from "react";
import { View, Text, Pressable, Modal } from "react-native";

export interface SelectOption<T> {
  value: T;
  label: string;
}

interface SelectDropdownProps<T extends string> {
  label: string;
  value: T | null;
  options: SelectOption<T>[];
  onSelect: (value: T) => void;
  placeholder?: string;
}

export function SelectDropdown<T extends string>({
  label,
  value,
  options,
  onSelect,
  placeholder = "Select",
}: SelectDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontFamily: "DMSans_400Regular", fontSize: 13, color: "#8A9DB8", marginBottom: 8 }}>
        {label}
      </Text>
      <Pressable
        onPress={() => setOpen(true)}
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
          {selected?.label ?? placeholder}
        </Text>
        <Text style={{ color: "#5BA8DB", fontSize: 18 }}>▾</Text>
      </Pressable>

      <Modal transparent visible={open}>
        <Pressable
          style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" }}
          onPress={() => setOpen(false)}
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
            <Text style={{ fontFamily: "DMSans_500Medium", fontSize: 16, color: "#F5F9FF", marginBottom: 16 }}>
              {label}
            </Text>
            {options.map((opt, i) => (
              <Pressable
                key={opt.value}
                onPress={() => {
                  onSelect(opt.value);
                  setOpen(false);
                }}
                style={{
                  paddingVertical: 14,
                  ...(i < options.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: "rgba(17, 38, 82, 0.5)",
                  }),
                }}
              >
                <Text
                  style={{
                    fontFamily: "DMSans_500Medium",
                    fontSize: 16,
                    color: value === opt.value ? "#5BA8DB" : "#EFF4F8",
                  }}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
