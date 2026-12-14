import { useEffect, useRef, useState } from "react";
import { Alert, Image, Linking, Pressable, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Picker from "expo-image-picker";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import { File } from "expo-file-system";
import { Redirect, router } from "expo-router";
import { Screen } from "@/components/common/Screen";
import { Action, ui, Section } from "@/components/common/Controls";
import { ApiError, mobileFetch } from "@/services/mobileApi";
import { useAppState } from "@/providers/AppProvider";
import { OutsoleSide, OUTSOLE_RETAKE_GUIDANCE } from "@/lib/outsoleAnalysis";
const sides = ["left", "right"] as const;
const names = { left: "왼쪽", right: "오른쪽" };
const discard = (uri?: string) => {
  if (uri)
    try {
      new File(uri).delete();
    } catch {
      /* Already evicted by the OS. */
    }
};
export default function Outsole() {
  const { token } = useAppState();
  const [photos, setPhotos] = useState<Partial<Record<OutsoleSide, string>>>(
    {},
  );
  const files = useRef(new Set<string>());
  const [retake, setRetake] = useState<string[]>([]);
  const [working, set] = useState<OutsoleSide | "analysis" | null>(null);
  const [message, report] = useState("");
  const lock = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    const cache = files.current;
    return () => {
      mounted.current = false;
      cache.forEach(discard);
      cache.clear();
    };
  }, []);
  if (!token) return <Redirect href="/login" />;
  const change = (side: OutsoleSide, uri?: string) => {
    const old = photos[side];
    if (old) {
      discard(old);
      files.current.delete(old);
    }
    if (uri) files.current.add(uri);
    setPhotos((prev) => ({ ...prev, [side]: uri }));
    setRetake((prev) => prev.filter((s) => s !== side));
    report("");
  };
  const pick = async (side: OutsoleSide, camera: boolean) => {
    if (lock.current) return;
    lock.current = true;
    set(side);
    try {
      if (camera && !(await Picker.requestCameraPermissionsAsync()).granted) {
        Alert.alert(
          "카메라 접근이 필요해요",
          "설정에서 카메라 접근을 허용하거나 앨범에서 선택해 주세요.",
          [
            { text: "닫기" },
            { text: "설정 열기", onPress: () => Linking.openSettings() },
          ],
        );
        return;
      }
      const options: Picker.ImagePickerOptions = {
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 1,
      };
      const result = await (camera
        ? Picker.launchCameraAsync(options)
        : Picker.launchImageLibraryAsync(options));
      if (result.canceled) return;
      const a = result.assets[0];
      const resize = a.width > a.height ? { width: 1440 } : { height: 1440 };
      const file = await manipulateAsync(
        a.uri,
        Math.max(a.width, a.height) > 1440 ? [{ resize }] : [],
        { compress: 0.86, format: SaveFormat.JPEG },
      );
      if (!mounted.current) {
        discard(file.uri);
        return;
      }
      if (new File(file.uri).size > 2000000) {
        discard(file.uri);
        throw new Error();
      }
      change(side, file.uri);
    } catch {
      report("사진을 읽을 수 없거나 용량이 커요. 다른 사진을 선택해 주세요.");
    } finally {
      set(null);
      lock.current = false;
    }
  };
  const submit = async () => {
    if (lock.current || !photos.left || !photos.right || retake.length) return;
    lock.current = true;
    set("analysis");
    report("");
    try {
      const form = new FormData();
      for (const side of sides)
        form.append(side + "Image", {
          uri: photos[side],
          name: side + ".jpg",
          type: "image/jpeg",
        } as unknown as Blob);
      await mobileFetch("/api/outsole/analyze", token, {
        method: "POST",
        body: form,
      });
      if (mounted.current) router.replace("/shoe/outsole/result");
    } catch (e) {
      if (e instanceof ApiError && e.status === 422 && e.retakeSides?.length) {
        setRetake(e.retakeSides);
        report(OUTSOLE_RETAKE_GUIDANCE);
      } else report(e instanceof Error ? e.message : "다시 시도해 주세요.");
    } finally {
      set(null);
      lock.current = false;
    }
  };
  return (
    <Screen shoeTabs title="Outsole Analysis">
      <Text style={ui.label}>촬영 안내</Text>
      <Text style={ui.muted}>
        왼쪽과 오른쪽 밑창을 한 장씩 찍어 주세요. 좌우가 바뀌지 않게 확인하고,
        밝은 곳에서 밑창 전체가 보이도록 정면에서 찍어 주세요.
      </Text>
      <View
        style={[ui.panel, ui.row, { alignItems: "flex-start", padding: 12 }]}
      >
        {sides.map((side) => {
          const uri = photos[side],
            bad = retake.includes(side),
            label = names[side];
          return (
            <View key={side} style={{ flex: 1, gap: 10, alignItems: "center" }}>
              <Text style={ui.label}>{label}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={label + " 사진 " + (uri ? "변경" : "추가")}
                disabled={!!working}
                style={[
                  ui.panel,
                  {
                    width: "100%",
                    backgroundColor: "#1b242c",
                    aspectRatio: 0.7,
                    padding: 8,
                    alignItems: "center",
                    justifyContent: "center",
                  },
                  bad && { borderColor: "#ffc180" },
                ]}
                onPress={() =>
                  Alert.alert(label + " 밑창 사진", "", [
                    { text: "카메라로 촬영", onPress: () => pick(side, true) },
                    { text: "앨범에서 선택", onPress: () => pick(side, false) },
                    { text: "취소", style: "cancel" },
                  ])
                }
              >
                {uri ? (
                  <Image
                    source={{ uri }}
                    resizeMode="contain"
                    style={{ width: "100%", flex: 1 }}
                  />
                ) : (
                  <Feather name="camera" color="#9ee0b9" size={31} />
                )}
                <Text style={ui.green}>
                  {working === side
                    ? "처리 중…"
                    : bad
                      ? "사진 다시 올리기"
                      : uri
                        ? "사진 변경"
                        : "사진 추가"}
                </Text>
              </Pressable>
              {bad && (
                <Text style={ui.error}>
                  {label} 밑창 전체가 보이게 다시 찍어 주세요.
                </Text>
              )}
              {uri && (
                <Pressable
                  disabled={!!working}
                  onPress={() => change(side)}
                  style={{ minHeight: 44, justifyContent: "center" }}
                >
                  <Text style={ui.muted}>사진 제거</Text>
                </Pressable>
              )}
            </View>
          );
        })}
      </View>
      {photos.left && photos.right && (
        <Pressable
          disabled={!!working}
          style={[ui.row, { justifyContent: "center", minHeight: 44 }]}
          onPress={() => {
            setPhotos({ left: photos.right, right: photos.left });
            setRetake((prev) =>
              prev.map((s) => (s === "left" ? "right" : "left")),
            );
            report("");
          }}
        >
          <Feather name="repeat" size={17} color="#cbd5e1" />
          <Text style={ui.muted}>좌우 바꾸기</Text>
        </Pressable>
      )}
      {!!message && (
        <Text accessibilityRole="alert" style={ui.error}>
          {message}
        </Text>
      )}
      {working === "analysis" && (
        <Text accessibilityLiveRegion="polite" style={ui.muted}>
          밑창 사진 두 장을 분석하고 있어요. 2분 이상 걸릴 수 있어요.
        </Text>
      )}
      <Action
        label="분석하기"
        busy={working === "analysis"}
        disabled={!!working || !photos.left || !photos.right || !!retake.length}
        onPress={submit}
      />
      <Action
        label="최근 결과 보기"
        secondary
        disabled={!!working}
        onPress={() => router.push("/shoe/outsole/result")}
      />
      <Section title="바깥쪽 마모">
        <Text style={ui.muted}>
          달릴 때 뒤꿈치 바깥쪽이 먼저 닿는 경우가 있어요. 이 때문에 밑창
          바깥쪽에 자연스럽게 마모가 생길 수 있어요.
        </Text>
      </Section>
    </Screen>
  );
}
