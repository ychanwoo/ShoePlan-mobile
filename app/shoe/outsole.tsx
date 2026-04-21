import { useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Screen } from "@/components/common/Screen";
import { theme } from "@/constants/theme";
import { useAppState } from "@/providers/AppProvider";

export default function OutsolePage() {
  const { analyses, currentShoe, runOutsoleAnalysis } = useAppState();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const openCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("권한 필요", "카메라 권한을 허용해야 촬영할 수 있습니다.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
    });

    if (!result.canceled) setImageUri(result.assets[0]?.uri ?? null);
  };

  const openLibrary = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("권한 필요", "사진 보관함 권한을 허용해야 업로드할 수 있습니다.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
    });

    if (!result.canceled) setImageUri(result.assets[0]?.uri ?? null);
  };

  const analyze = async () => {
    if (!imageUri) {
      Alert.alert("이미지 필요", "먼저 아웃솔 이미지를 촬영하거나 선택해주세요.");
      return;
    }

    try {
      setSubmitting(true);
      await runOutsoleAnalysis({
        imageUri,
        shoe: currentShoe,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const latest = analyses[0];

  return (
    <Screen title="아웃솔 분석">
      <View style={styles.card}>
        <Text style={styles.label}>대표 러닝화</Text>
        <Text style={styles.shoeName}>
          {currentShoe ? `${currentShoe.brand} ${currentShoe.model}` : "미등록"}
        </Text>
        <Text style={styles.copy}>
          웹 `Shoe` 탭의 아웃솔 분석 진입점에 맞춰, 모바일에서는 카메라와 갤러리 업로드를 바로 사용할 수 있게 연결했습니다.
        </Text>
      </View>

      <View style={styles.card}>
        {imageUri ? <Image source={{ uri: imageUri }} style={styles.preview} /> : null}
        <View style={styles.buttonRow}>
          <Pressable onPress={openCamera} style={styles.primaryButton}>
            <Text style={styles.primaryButtonLabel}>카메라 촬영</Text>
          </Pressable>
          <Pressable onPress={openLibrary} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonLabel}>갤러리 선택</Text>
          </Pressable>
        </View>
        <Text style={styles.copy}>
          뒤꿈치와 전족부가 모두 보이도록 정면에서 촬영하면 비교가 더 쉬워집니다.
        </Text>
      </View>

      <Pressable onPress={analyze} style={styles.primaryButton}>
        <Text style={styles.primaryButtonLabel}>
          {submitting ? "분석 중..." : "기본 분석 실행"}
        </Text>
      </Pressable>

      {latest ? (
        <View style={styles.card}>
          <Text style={styles.resultTitle}>최근 분석 결과</Text>
          <Text style={styles.resultLabel}>마모 위치: {latest.dominantWearSide}</Text>
          <Text style={styles.resultLabel}>마모 강도: {latest.wearSeverity}</Text>
          <Text style={styles.resultCopy}>{latest.summary}</Text>
          <Text style={styles.resultCopy}>{latest.recommendation}</Text>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 18,
    padding: 18,
    gap: 10,
  },
  label: {
    color: theme.colors.textSubtle,
    fontSize: 12,
  },
  shoeName: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  copy: {
    color: theme.colors.textMuted,
    lineHeight: 22,
  },
  preview: {
    width: "100%",
    height: 240,
    borderRadius: 16,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
  },
  primaryButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  primaryButtonLabel: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  secondaryButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: "#27323A",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  secondaryButtonLabel: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  resultTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  resultLabel: {
    color: theme.colors.textMuted,
    fontSize: 14,
  },
  resultCopy: {
    color: "#FFFFFF",
    lineHeight: 22,
  },
});
