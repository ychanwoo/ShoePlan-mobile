import { useState, useCallback, useRef } from "react";
import { Image, Text, View, Share, Alert } from "react-native";
import { Redirect, router, useFocusEffect } from "expo-router";
import { Screen } from "@/components/common/Screen";
import { Action, ui, Section } from "@/components/common/Controls";
import { useAppState } from "@/providers/AppProvider";
import { mobileFetch } from "@/services/mobileApi";
import {
  OUTSOLE_CLASS_LABEL as labels,
  OUTSOLE_RESULT_COPY as copy,
  OutsoleAnalysisResult,
} from "@/lib/outsoleAnalysis";
export default function Result() {
  const { token } = useAppState();
  const [result, set] = useState<OutsoleAnalysisResult | null>(null),
    [message, report] = useState("결과를 불러오고 있어요.");
  const refreshed = useRef(false),
    generation = useRef(0);
  const load = useCallback(async () => {
    if (!token) return;
    const request = ++generation.current;
    try {
      const data = await mobileFetch<{ result: OutsoleAnalysisResult | null }>(
        "/api/outsole/result",
        token,
      );
      if (request === generation.current) {
        set(data.result);
        report(data.result ? "" : "저장된 분석 결과가 없어요.");
      }
    } catch (e) {
      if (request === generation.current)
        report(e instanceof Error ? e.message : "다시 시도해 주세요.");
    }
  }, [token]);
  useFocusEffect(
    useCallback(() => {
      refreshed.current = false;
      void load();
      return () => {
        generation.current++;
      };
    }, [load]),
  );
  if (!token) return <Redirect href="/login" />;
  return (
    <Screen shoeTabs title="Analysis Results" onRefresh={load}>
      {!!message && <Text style={ui.muted}>{message}</Text>}
      {result && (
        <>
          <View style={ui.panel}>
            <View style={[ui.row, { alignItems: "flex-start" }]}>
              {(["left", "right"] as const).map((side) => {
                const { className, confidence } = result[side],
                  url =
                    side === "left"
                      ? result.leftImageUrl
                      : result.rightImageUrl;
                return (
                  <View
                    key={side}
                    style={{ flex: 1, alignItems: "center", gap: 9 }}
                  >
                    <Text style={ui.label}>
                      {side === "left" ? "왼쪽" : "오른쪽"}
                    </Text>
                    <View
                      style={[
                        ui.panel,
                        {
                          padding: 6,
                          width: "100%",
                          aspectRatio: 0.7,
                          justifyContent: "center",
                        },
                      ]}
                    >
                      {url ? (
                        <Image
                          source={{ uri: url, cache: "reload" }}
                          resizeMode="contain"
                          style={{ flex: 1 }}
                          onError={() => {
                            if (!refreshed.current) {
                              refreshed.current = true;
                              void load();
                            } else
                              report(
                                "사진을 불러오지 못했어요. 아래로 당겨 다시 시도해 주세요.",
                              );
                          }}
                        />
                      ) : (
                        <Text style={ui.muted}>사진 없음</Text>
                      )}
                    </View>
                    <Text style={ui.title}>{labels[className]}</Text>
                    {className !== "unknown" &&
                      confidence !== null &&
                      confidence >= 0 &&
                      confidence <= 1 && (
                        <Text style={ui.green}>
                          신뢰도 {Math.round(confidence * 100)}%
                        </Text>
                      )}
                    <Text style={ui.muted}>{copy[className]}</Text>
                  </View>
                );
              })}
            </View>
          </View>
          <Text style={ui.label}>결과 읽는 법</Text>
          <Text style={ui.muted}>
            사진 속 마모 패턴이 해당 판정에 얼마나 부합하는지 모델이 매긴
            점수예요. 각도와 조명에 따라 달라질 수 있어요.
          </Text>
          <Action
            label="다시 분석하기"
            onPress={() => router.replace("/shoe/outsole")}
          />
          <Action
            label="공유하기"
            secondary
            onPress={() =>
              Share.share({
                message:
                  "ShoePlan 밑창 분석\n왼쪽 " +
                  labels[result.left.className] +
                  " / 오른쪽 " +
                  labels[result.right.className] +
                  "\nhttps://shoeplan.vercel.app",
              }).catch(() => Alert.alert("공유할 수 없어요."))
            }
          />
        </>
      )}
      {!result && (
        <Action
          label="다시 분석하기"
          secondary
          onPress={() => router.replace("/shoe/outsole")}
        />
      )}
    </Screen>
  );
}
