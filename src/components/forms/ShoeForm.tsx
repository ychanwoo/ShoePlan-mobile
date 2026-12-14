import { useState, useCallback } from "react";
import {
  BackHandler,
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect, router } from "expo-router";
import { randomUUID } from "expo-crypto";
import { Screen } from "@/components/common/Screen";
import {
  Action,
  Progress,
  Section,
  Select,
  ui,
} from "@/components/common/Controls";
import { useAppState } from "@/providers/AppProvider";
import { BRANDS, MODELS } from "@/constants/options";
import {
  parseRunningMix,
  runningTypes,
  getLegacyRunningType,
  summarizeRunningMix,
  RunningMix,
  RunningType,
} from "@/lib/shoeRegistration";
import { distanceMap, monthMap } from "@/utils/mileage";
import { setOnboardingDraft } from "@/storage/onboardingDraft";

import { allocate } from "@/lib/allocate";
function Mix({
  value,
  change,
}: {
  value: RunningMix;
  change: (m: RunningMix) => void;
}) {
  const ids = runningTypes
    .map((t) => t.id)
    .filter((id) => value[id] !== undefined);
  const total = Object.values(value).reduce((a, b) => a + b, 0);
  return (
    <View style={{ gap: 12 }}>
      <Text style={ui.label}>이 러닝화로 어떤 러닝을 하나요?</Text>
      <Text style={ui.muted}>
        이 신발로 달리는 거리만 기준으로 골라 주세요.
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {runningTypes.map(({ id, label }) => (
          <Pressable
            key={id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: ids.includes(id) }}
            onPress={() =>
              change(
                allocate(
                  ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
                ),
              )
            }
            style={[ui.chip, { width: "48%" }, ids.includes(id) && ui.on]}
          >
            <Text style={ids.includes(id) ? ui.green : ui.label}>{label}</Text>
          </Pressable>
        ))}
      </View>
      {ids.length > 1 && (
        <>
          <Text style={ui.label}>이 신발로 달리는 거리 비중</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {runningTypes
              .filter((t) => ids.includes(t.id))
              .map((t) => (
                <Pressable
                  style={ui.chip}
                  key={t.id}
                  onPress={() => change(allocate(ids, t.id))}
                >
                  <Text style={ui.muted}>주로 {t.label}</Text>
                </Pressable>
              ))}
            <Pressable style={ui.chip} onPress={() => change(allocate(ids))}>
              <Text style={ui.muted}>비슷하게</Text>
            </Pressable>
          </View>
          {runningTypes
            .filter((t) => ids.includes(t.id))
            .map(({ id, label }) => (
              <View style={ui.row} key={id}>
                <Text style={[ui.label, { flex: 1 }]}>{label}</Text>
                <TextInput
                  accessibilityLabel={label + " 비중"}
                  keyboardType="number-pad"
                  selectTextOnFocus
                  maxLength={3}
                  style={[ui.field, { width: 85, textAlign: "right" }]}
                  value={value[id] ? String(value[id]) : ""}
                  placeholder="0"
                  placeholderTextColor="#abbac5"
                  onChangeText={(s) =>
                    change({
                      ...value,
                      [id]: Number(s.replace(/\setDistance/g, "")),
                    })
                  }
                />
                <Text style={ui.muted}>%</Text>
              </View>
            ))}
          <Text style={total === 100 ? ui.green : ui.error}>
            합계 {total}% / 100%
          </Text>
        </>
      )}
    </View>
  );
}
export function ShoeForm({ mode }: { mode: "survey" | "add" | "stats" }) {
  const { row, token, saveStats, manageShoe, completeSurvey } = useAppState();
  const edit = mode === "stats",
    survey = mode === "survey",
    old = edit ? row : null;
  const [id] = useState(() => randomUUID());
  const [step, setStep] = useState(1),
    [busy, setBusy] = useState(false);
  const [height, setHeight] = useState(row?.height ? String(row.height) : ""),
    [weight, setWeight] = useState(row?.weight ? String(row.weight) : "");
  const [brand, setBrand] = useState(old?.shoe_brand || ""),
    [model, setModel] = useState(old?.shoe_model || ""),
    [nickname, setNickname] = useState(old?.shoe_nickname || "");
  const [shoeAge, setAge] = useState(old?.shoe_age || ""),
    [distance, setDistance] = useState(old?.running_distance || ""),
    [custom, setCustom] = useState(String(old?.running_distance_custom ?? ""));
  const legacy = getLegacyRunningType(old?.running_type);
  const [mix, setMix] = useState<RunningMix>(
    () =>
      parseRunningMix(old?.running_mix) ?? (legacy ? { [legacy]: 100 } : {}),
  );
  const [running, setRunning] = useState(old?.is_running !== false),
    [replace, setReplace] = useState(false);
  const identity = edit || (survey ? step === 4 : step === 1),
    monthly = edit || step === 2,
    training = edit || (survey ? step === 3 : step === 2);
  const next = async () => {
    if (busy) return;
    const invalid = (s: string) => Alert.alert("입력 내용을 확인해 주세요", s);
    if (
      survey &&
      step === 1 &&
      !(+height >= 130 && +height <= 230 && +weight >= 40 && +weight <= 140)
    )
      return invalid("키와 체중을 모두 선택해 주세요.");
    if (identity && (!brand || !model))
      return invalid("브랜드와 모델을 선택해 주세요.");
    if (!edit && (survey ? step === 5 : step === 1) && !shoeAge)
      return invalid("사용 기간을 선택해 주세요.");
    if (
      monthly &&
      (!distance ||
        (distance === "직접입력" && !(+custom > 0 && +custom <= 3000)))
    )
      return invalid("월간 거리는 1~3,000 km로 입력해 주세요.");
    const unchangedLegacy =
      edit && !Object.keys(mix).length && !legacy && !old?.running_mix;
    if (
      training &&
      !unchangedLegacy &&
      (!parseRunningMix(mix) || Object.values(mix).some((v) => v === 0))
    )
      return invalid(
        "선택한 유형마다 비중을 입력하고 합계가 100%인지 확인해 주세요.",
      );
    if (!edit && step < (survey ? 5 : 2)) {
      setStep(step + 1);
      return;
    }
    setBusy(true);
    try {
      const details = {
        brand,
        model,
        nickname: nickname.trim(),
        distance,
        distanceCustom: distance === "직접입력" ? Number(custom) : null,
        runningMix: unchangedLegacy ? undefined : mix,
      };
      if (edit) {
        await saveStats({
          ...details,
          isRunning: running,
          replaceShoe: replace,
        });
        setReplace(false);
        Alert.alert("저장했어요");
        return;
      }
      if (survey) {
        const draft = {
          height: +height,
          weight: +weight,
          runningDistance: distance,
          runningDistanceCustom: details.distanceCustom,
          runningMix: mix,
          runningType: summarizeRunningMix(mix),
          shoeBrand: brand,
          shoeModel: model,
          shoeAge,
          completed: true,
          surveyId: id,
        };
        if (!token) {
          await setOnboardingDraft(draft);
          router.push("/steps/preview");
          return;
        }
        await completeSurvey(draft);
      } else
        await manageShoe({ ...details, action: "add", shoeId: id, shoeAge });
      if (mode === "add" && router.canGoBack()) router.back();
      else router.dismissTo("/(tabs)/home");
    } catch (e) {
      Alert.alert(
        "저장하지 못했어요",
        e instanceof Error ? e.message : "다시 시도해 주세요.",
      );
    } finally {
      setBusy(false);
    }
  };
  useFocusEffect(
    useCallback(() => {
      const back = BackHandler.addEventListener("hardwareBackPress", () => {
        if (busy) return true;
        if (step <= 1) return false;
        setStep(step - 1);
        return true;
      });
      return () => back.remove();
    }, [step, busy]),
  );
  return (
    <Screen
      key={step}
      onBack={busy ? () => {} : step > 1 ? () => setStep(step - 1) : undefined}
      title={edit ? "Stats" : survey ? "러닝 설문" : "신발 추가"}
    >
      {!edit && <Progress step={step} total={survey ? 5 : 2} />}
      <View
        key={step}
        collapsable={false}
        pointerEvents={busy ? "none" : "auto"}
        style={{ gap: 16 }}
      >
        {survey && step === 1 && (
          <Section title="신체 정보">
            <Select
              title="키 (cm)"
              value={height}
              options={Array.from({ length: 101 }, (_, i) => String(i + 130))}
              change={setHeight}
            />
            <Select
              title="체중 (kg)"
              value={weight}
              options={Array.from({ length: 101 }, (_, i) => String(i + 40))}
              change={setWeight}
            />
          </Section>
        )}
        {identity && (
          <Section title="Running Shoe">
            <Select
              title="브랜드"
              value={brand}
              options={BRANDS}
              change={(v) => {
                if (v !== brand) {
                  setBrand(v);
                  setModel("");
                }
              }}
            />
            <Select
              title="모델명"
              value={model}
              options={MODELS[brand as keyof typeof MODELS] || []}
              change={setModel}
            />
            {!survey && (
              <>
                <Text style={ui.muted}>별칭 (선택)</Text>
                <TextInput
                  style={ui.field}
                  accessibilityLabel="신발 별칭"
                  placeholder="예: 템포런용"
                  placeholderTextColor="#9caebb"
                  maxLength={32}
                  value={nickname}
                  onChangeText={setNickname}
                />
              </>
            )}
            {edit && (
              <Pressable
                style={[
                  ui.row,
                  { minHeight: 48, justifyContent: "flex-start" },
                ]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: replace }}
                onPress={() =>
                  replace
                    ? setReplace(false)
                    : Alert.alert(
                        "새 러닝화로 교체할까요?",
                        "저장하면 이 켤레의 누적 거리가 0 km로 초기화돼요. 기록을 유지하려면 홈에서 신발을 추가해 주세요.",
                        [
                          { text: "아니오", style: "cancel" },
                          { text: "예", onPress: () => setReplace(true) },
                        ],
                      )
                }
              >
                <Text style={ui.green}>{replace ? "☑" : "☐"}</Text>
                <Text style={[ui.muted, { flex: 1 }]}>
                  새 러닝화로 교체하고 0 km부터 시작
                </Text>
              </Pressable>
            )}
          </Section>
        )}
        {!edit && (survey ? step === 5 : step === 1) && (
          <Select
            title="사용 기간"
            value={shoeAge}
            options={Object.keys(monthMap)}
            change={setAge}
          />
        )}
        {(monthly || training) && (
          <Section title="Running Profile">
            {monthly && (
              <>
                <Select
                  title="이 신발의 월간 주행거리"
                  value={distance}
                  options={[...Object.keys(distanceMap), "직접입력"]}
                  change={setDistance}
                />
                {distance === "직접입력" && (
                  <TextInput
                    accessibilityLabel="월간 거리 km"
                    keyboardType="number-pad"
                    style={ui.field}
                    maxLength={4}
                    placeholder="월간 거리 (km)"
                    placeholderTextColor="#a7b6bf"
                    value={custom}
                    onChangeText={(v) =>
                      setCustom(v.replace(/\setDistance/g, ""))
                    }
                  />
                )}
              </>
            )}
            {training && <Mix value={mix} change={setMix} />}
          </Section>
        )}
        {edit && (
          <Section title="Running Status" gray={!running}>
            <View style={ui.row}>
              {["러닝 중", "휴식 중"].map((s, i) => (
                <Pressable
                  key={s}
                  accessibilityRole="button"
                  accessibilityState={{ selected: running === (i === 0) }}
                  onPress={() => setRunning(i === 0)}
                  style={[
                    ui.chip,
                    { flex: 1 },
                    running && i === 0 && ui.on,
                    !running && i === 1 && { backgroundColor: "#53606b" },
                  ]}
                >
                  <Text style={ui.label}>{s}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={ui.muted}>
              휴식 중에는 예상 주행거리가 늘어나지 않아요.
            </Text>
          </Section>
        )}
      </View>
      <Action
        label={
          edit
            ? "Save"
            : survey && step === 5
              ? "결과 보기"
              : !survey && step === 2
                ? "신발 추가"
                : "다음"
        }
        busy={busy}
        onPress={next}
      />
      {!edit && step > 1 && (
        <Action
          label="이전"
          secondary
          disabled={busy}
          onPress={() => setStep(step - 1)}
        />
      )}
    </Screen>
  );
}
