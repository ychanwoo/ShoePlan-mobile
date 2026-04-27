import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { Screen } from "@/components/common/Screen";
import { theme } from "@/constants/theme";
import { useAppState } from "@/providers/AppProvider";

export default function OutsolePage() {
  const { currentShoe, runOutsoleAnalysis } = useAppState();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const hasShoeData = Boolean(currentShoe);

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
      setTimeout(() => {
        router.push("/shoe/outsole/result" as never);
      }, 3000);
    } catch (error) {
      setSubmitting(false);
      Alert.alert(
        "분석 실패",
        error instanceof Error ? error.message : "다시 시도해 주세요.",
      );
    }
  };

  if (submitting) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator color={theme.colors.primary} size="large" />
        <Text style={styles.loadingText}>아웃솔 마모 패턴을 분석 중입니다...</Text>
      </View>
    );
  }

  return (
    <Screen title="Outsole">
      <View style={styles.card}>
        <Text style={styles.label}>Outsole Check</Text>
        <Text style={styles.guideTitle}>아웃솔 사진으로 마모 패턴 확인</Text>
        <View style={styles.guideList}>
          <GuideLine text="뒤꿈치와 전족부가 한 화면에 들어오게 촬영해주세요." />
          <GuideLine text="밝은 곳에서 신발 바닥을 최대한 평평하게 맞추면 좋아요." />
          <GuideLine
            text={
              hasShoeData
                ? "저장된 러닝 데이터와 함께 기본 분석을 진행합니다."
                : "러닝화 정보를 등록하면 분석 결과가 더 자연스럽게 연결됩니다."
            }
          />
        </View>
      </View>

      <View style={styles.card}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.preview} />
        ) : (
          <View style={styles.emptyPreview}>
            <Feather color="#94A3B8" name="image" size={34} />
            <Text style={styles.emptyPreviewText}>아웃솔 사진을 추가해주세요</Text>
          </View>
        )}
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
          분석 실행
        </Text>
      </Pressable>
    </Screen>
  );
}

function GuideLine({ text }: { text: string }) {
  return (
    <View style={styles.guideLine}>
      <Feather color={theme.colors.primary} name="check-circle" size={16} />
      <Text style={styles.guideText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.header,
    gap: 16,
  },
  loadingText: {
    color: "#CBD5E1",
    fontSize: 14,
  },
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
  guideTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  guideList: {
    gap: 12,
    marginTop: 4,
  },
  guideLine: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  guideText: {
    flex: 1,
    color: theme.colors.textMuted,
    lineHeight: 22,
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
  emptyPreview: {
    width: "100%",
    height: 240,
    borderRadius: 16,
    backgroundColor: "#1B242C",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  emptyPreviewText: {
    color: "#94A3B8",
    fontSize: 14,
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
});
