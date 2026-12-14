import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { Screen } from "@/components/common/Screen";
import { ui, Section, Action } from "@/components/common/Controls";
import { mobileFetch } from "@/services/mobileApi";
type Report = {
  totalUsers: number;
  warningUsers: number;
  averageUsagePercent: number;
  distanceMode: string;
  riskCounts: Record<string, number>;
  runningTypeCounts: Record<string, number>;
};
function ReportSlides({ data }: { data: Report }) {
  const [width, setWidth] = useState(0),
    [page, setPage] = useState(0);
  const percent = (n: number) =>
    data.totalUsers ? Math.round((n * 100) / data.totalUsers) : 0;
  const names: Record<string, string> = {
    safe: "안전",
    caution: "주의",
    replace: "교체 권장",
  };
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && (
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) =>
            setPage(Math.round(e.nativeEvent.contentOffset.x / width))
          }
        >
          <View style={{ width, gap: 16 }}>
            <Text style={ui.label}>러닝화 사용 요약</Text>
            {[
              ["주의·교체 비율", percent(data.warningUsers) + "%"],
              ["최다 구간", data.distanceMode],
              ["평균 사용률", data.averageUsagePercent + "%"],
            ].map(([label, value]) => (
              <View style={ui.row} key={label}>
                <Text style={ui.muted}>{label}</Text>
                <Text style={ui.green}>{value}</Text>
              </View>
            ))}
          </View>
          {[data.riskCounts, data.runningTypeCounts].map((entries, i) => (
            <View style={{ width, gap: 9 }} key={i}>
              <Text style={ui.label}>
                {i ? "러닝 유형별 러너 비율" : "신발 수명 구간별 비율"}
              </Text>
              {Object.entries(entries).map(([k, v]) => (
                <View key={k} style={ui.row}>
                  <Text style={[ui.muted, { width: 110 }]}>
                    {names[k] || k}
                  </Text>
                  <View
                    style={{
                      flex: 1,
                      height: 6,
                      borderRadius: 4,
                      backgroundColor: "#40505a",
                    }}
                  >
                    <View
                      style={{
                        height: 6,
                        borderRadius: 4,
                        width: (percent(v) + "%") as `${number}%`,
                        backgroundColor:
                          k === "replace"
                            ? "#f08a83"
                            : k === "caution"
                              ? "#f1c573"
                              : "#86d2ac",
                      }}
                    />
                  </View>
                  <Text style={ui.label}>{percent(v)}%</Text>
                </View>
              ))}
            </View>
          ))}
        </ScrollView>
      )}
      <View
        style={{
          flexDirection: "row",
          alignSelf: "center",
          gap: 6,
          marginTop: 18,
        }}
      >
        {[0, 1, 2].map((i) => (
          <View
            key={i}
            style={{
              width: page === i ? 18 : 6,
              height: 6,
              borderRadius: 5,
              backgroundColor: i === page ? "#86d2ac" : "#576872",
            }}
          />
        ))}
      </View>
    </View>
  );
}
export default function Shoe() {
  const [data, set] = useState<Report | null>(null),
    [error, fail] = useState(false);
  const load = async () => {
    fail(false);
    try {
      set(await mobileFetch<Report>("/api/shoe-insights", null));
    } catch {
      fail(true);
    }
  };
  useEffect(() => {
    void load();
  }, []);
  return (
    <Screen title="Shoe" onRefresh={load}>
      <Text style={ui.title}>러너들의 신발 사용 리포트</Text>
      <View style={ui.panel}>
        {error ? (
          <Action label="리포트 다시 불러오기" secondary onPress={load} />
        ) : data?.totalUsers ? (
          <ReportSlides data={data} />
        ) : (
          <Text style={ui.muted}>
            {data ? "표시할 기록이 없어요." : "리포트를 불러오고 있어요."}
          </Text>
        )}
      </View>
      <Section title="러닝화 선택 가이드">
        {[
          ["이지런 · 장거리", "편안한 쿠션의 데일리화"],
          ["템포런 · 인터벌", "가볍고 반응이 빠른 훈련화"],
          ["신어 볼 때", "발가락은 여유 있게, 뒤꿈치는 잘 잡히게"],
        ].map(([k, v]) => (
          <View key={k}>
            <Text style={ui.label}>{k}</Text>
            <Text style={ui.muted}>{v}</Text>
          </View>
        ))}
        <View style={ui.row}>
          {[
            [
              "착화 기준 (AAOS)",
              "https://www.orthoinfo.org/bodypart/foot-ankle/athletic-shoes/",
            ],
            [
              "훈련 유형 (ASICS)",
              "https://www.asics.com/nz/en-nz/media/wysiwyg/pdf/AS-0539_Medical_TechBrochure_AW25_NZ_1.pdf#page=4",
            ],
          ].map(([k, u]) => (
            <Pressable
              key={k}
              style={{ minHeight: 44, justifyContent: "center", flex: 1 }}
              onPress={() => Linking.openURL(u)}
            >
              <Text style={[ui.green, { fontSize: 13 }]}>{k} ↗</Text>
            </Pressable>
          ))}
        </View>
      </Section>
      <Text style={ui.title}>러닝화 점검과 추천</Text>
      {(["outsole", "recommend"] as const).map((path, i) => (
        <Pressable
          key={path}
          style={[ui.panel, ui.row]}
          onPress={() => router.push(i ? "/shoe/recommend" : "/shoe/outsole")}
        >
          <Feather
            name={i ? "compass" : "maximize"}
            size={23}
            color="#9ee0b9"
          />
          <View style={{ flex: 1 }}>
            <Text style={ui.label}>{i ? "러닝화 추천" : "아웃솔 분석"}</Text>
            <Text style={ui.muted}>
              {i ? "러닝 습관과 선호도" : "밑창 마모 패턴 확인"}
            </Text>
          </View>
          <Feather name="chevron-right" size={20} color="#ccd6dd" />
        </Pressable>
      ))}
    </Screen>
  );
}
