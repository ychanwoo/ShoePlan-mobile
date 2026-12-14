import { Alert, Pressable, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useState, useEffect } from "react";
import { router } from "expo-router";
import { Screen } from "@/components/common/Screen";
import { HomeUsageRing } from "@/components/common/HomeUsageRing";
import { OptionModal } from "@/components/common/OptionModal";
import { Action, ui } from "@/components/common/Controls";
import { useAppState } from "@/providers/AppProvider";
import { calculateShoeLife, profileShoeData } from "@/utils/mileage";

export default function Home() {
  const { row, shoes, manageShoe, refreshAll } = useAppState();
  const [open, set] = useState(false),
    [busy, wait] = useState(false);
  const [, tick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => tick((i) => i + 1), 60000);
    return () => clearInterval(timer);
  }, []);
  const life = row && calculateShoeLife(profileShoeData(row));
  const info = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="예상 수명 계산 방법"
      hitSlop={12}
      onPress={() =>
        Alert.alert(
          "러닝화 수명",
          (life ? "누적 주행 거리 " + life.usedDistance + " km\n\n" : "") +
            "모델별 기준 거리와 체중, 러닝 유형별 비중으로 계산한 예상치예요. 휴식 중에는 거리가 늘어나지 않아요.",
        )
      }
    >
      <Feather color="#cbd5e1" name="info" size={22} />
    </Pressable>
  );
  if (!life || !row)
    return (
      <Screen title="Home" rightSlot={info}>
        <Text style={ui.title}>첫 러닝화를 등록해 주세요</Text>
        <Action label="러닝 설문 시작" onPress={() => router.push("/steps")} />
      </Screen>
    );
  const items = shoes.map((s) => s.id);
  const select = async (choice: string) => {
    const shoe = shoes[items.indexOf(choice)];
    if (!shoe || shoe.id === row.active_shoe_id || busy) return;
    wait(true);
    try {
      await manageShoe({ action: "select", shoeId: shoe.id });
    } catch (e) {
      Alert.alert(
        "전환 실패",
        e instanceof Error ? e.message : "다시 시도해 주세요.",
      );
    } finally {
      wait(false);
    }
  };
  const pct = life.usagePercent;
  return (
    <Screen title="Home" rightSlot={info} onRefresh={refreshAll}>
      <View style={{ alignItems: "center" }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="신발 선택"
          disabled={busy}
          onPress={() => set(true)}
          style={{ alignItems: "center", gap: 6 }}
        >
          <Text style={ui.muted}>
            {row.shoe_brand}
            {row.shoe_nickname ? " · " + row.shoe_model : ""}
          </Text>
          <View style={[ui.row, { maxWidth: "95%" }]}>
            <Text style={[ui.title, { flexShrink: 1 }]} numberOfLines={2}>
              {busy ? "불러오는 중…" : row.shoe_nickname || row.shoe_model}
            </Text>
            <Feather name="chevron-down" size={18} color="#9ee0b9" />
          </View>
        </Pressable>
        <View style={[ui.row, { gap: 20, marginTop: 4 }]}>
          <Pressable
            style={{ minHeight: 48, justifyContent: "center" }}
            onPress={() => router.navigate("/(tabs)/stats")}
          >
            <Text style={[ui.muted, { textDecorationLine: "underline" }]}>
              신발 정보 수정
            </Text>
          </Pressable>
          <Pressable
            style={{ minHeight: 48, justifyContent: "center" }}
            disabled={busy}
            onPress={() => router.push("/shoe/add")}
          >
            <Text style={ui.green}>＋ 신발 추가</Text>
          </Pressable>
        </View>
      </View>
      <OptionModal
        title="내 러닝화"
        visible={open}
        options={items}
        details={shoes.map((s) => ({
          name: s.nickname || s.shoe_model,
          sub: [
            s.shoe_brand,
            s.nickname ? s.shoe_model : null,
            s.is_running === false ? "· 휴식 중" : "· 러닝 중",
          ]
            .filter(Boolean)
            .join(" "),
        }))}
        value={row.active_shoe_id ?? null}
        onSelect={select}
        onClose={() => set(false)}
      />
      <View style={{ alignItems: "center", gap: 16 }}>
        <HomeUsageRing percentage={pct} />
        <Text style={ui.muted}>
          {row.is_running === false
            ? "예상 주행거리 누적을 멈췄어요"
            : pct === 0
              ? "권장 수명에 도달했어요"
              : "예상 남은 기간 약 " + life.remainingMonths + "개월"}
        </Text>
      </View>
      <View style={ui.panel}>
        {[
          [
            "남은 주행 거리",
            Math.max(0, life.recommendedLife - life.usedDistance),
          ],
          ["개인 예상 수명", life.recommendedLife],
        ].map(([title, n], i) => (
          <View
            key={title}
            style={[
              ui.row,
              {
                borderBottomColor: "#38454d",
                borderBottomWidth: 1,
                paddingBottom: 14,
              },
            ]}
          >
            <Text style={ui.muted}>{title}</Text>
            <Text
              style={
                i ? ui.label : [ui.title, { color: "#9ee0b9", fontSize: 24 }]
              }
            >
              {n} km
            </Text>
          </View>
        ))}
        <Text style={[ui.muted, { fontSize: 12 }]}>
          모델 기준 · 러닝 습관 반영
        </Text>
      </View>
    </Screen>
  );
}
