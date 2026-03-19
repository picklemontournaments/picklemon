import React from "react";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { Trophy, Pencil } from "lucide-react-native";
import { getTournamentStatusFromDoc, getTournamentStatusLabel } from "@picklemon/shared";
import { SectionHeader } from "../SectionHeader";
import { useAdminTournaments, type TournamentWithId } from "../../hooks/useAdminTournaments";

function formatDate(ts: { seconds?: number }) {
  if (!ts?.seconds) return "—";
  const d = new Date(ts.seconds * 1000);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}


export interface AdminTournamentListProps {
  adminUid: string | undefined;
  style?: { marginTop?: number };
}

export function AdminTournamentList({ adminUid, style }: AdminTournamentListProps) {
  const router = useRouter();
  const { tournaments, loading } = useAdminTournaments(adminUid);

  if (!adminUid) return null;

  return (
    <View style={[{ marginTop: 24 }, style]}>
      <SectionHeader title="MANAGE TOURNAMENTS" count={tournaments.length} />
      {loading ? (
        <View style={{ paddingVertical: 24, alignItems: "center" }}>
          <ActivityIndicator size="small" color="#5BA8DB" />
        </View>
      ) : tournaments.length === 0 ? (
        <View
          style={{
            backgroundColor: "#060F1E",
            borderRadius: 16,
            padding: 20,
            borderWidth: 1,
            borderColor: "rgba(17, 38, 82, 0.25)",
          }}
        >
          <Text
            style={{
              fontFamily: "DMSans_400Regular",
              fontSize: 14,
              color: "#8A9DB8",
              textAlign: "center",
            }}
          >
            No tournaments yet. Create one to get started.
          </Text>
        </View>
      ) : (
        <View style={{ gap: 8, marginTop: 8 }}>
          {tournaments.map((t) => (
            <AdminTournamentRow
              key={t.id}
              tournament={t}
              onEdit={() => router.push(`/(app)/edit-tournament/${t.id}`)}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function AdminTournamentRow({
  tournament,
  onEdit,
}: {
  tournament: TournamentWithId;
  onEdit: () => void;
}) {
  const ts = (tournament.startDate ?? tournament.date) as { seconds?: number };
  const status = getTournamentStatusFromDoc(tournament);

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#060F1E",
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: "rgba(17, 38, 82, 0.25)",
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          backgroundColor: "#112652",
          alignItems: "center",
          justifyContent: "center",
          marginRight: 12,
        }}
      >
        <Trophy size={20} color="#5BA8DB" />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={{ fontFamily: "Exo2_700Bold", fontSize: 14, color: "#F5F9FF" }}
          numberOfLines={1}
        >
          {tournament.name}
        </Text>
        <Text
          style={{
            fontFamily: "DMSans_400Regular",
            fontSize: 12,
            color: "#8A9DB8",
            marginTop: 2,
          }}
        >
          {formatDate(ts)} · {getTournamentStatusLabel(status)}
        </Text>
      </View>
      <Pressable
        onPress={onEdit}
        hitSlop={8}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 10,
          backgroundColor: "rgba(91, 168, 219, 0.15)",
          borderWidth: 1,
          borderColor: "rgba(91, 168, 219, 0.4)",
        }}
      >
        <Pencil size={16} color="#5BA8DB" />
        <Text style={{ fontFamily: "Exo2_700Bold", fontSize: 12, color: "#5BA8DB" }}>
          Edit
        </Text>
      </Pressable>
    </View>
  );
}
