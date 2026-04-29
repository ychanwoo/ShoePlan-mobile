import { useEffect, useMemo, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { theme } from "@/constants/theme";
import { env } from "@/lib/env";
import {
  getOnboardingDraft,
  getPreviewShoe,
  setPreviewShoe,
} from "@/storage/onboardingDraft";
import { calculateShoeLife } from "@/utils/calculateShoeLife";

const SHOES = [
  "nike-pegasus",
  "nike-vomero",
  "nike-zoomfly",
  "nike-vaporfly",
  "nike-alphafly",
  "adidas-boston",
  "adidas-adios-pro-3",
  "adidas-evo-sl",
  "adidas-adios-pro-4",
  "adidas-supernova-rise",
  "puma-velocity",
  "puma-deviate",
  "puma-deviate-elite",
  "puma-fast-r-elite",
  "nb-freshfoam",
  "nb-sc-trainer",
  "nb-rebel",
  "nb-sc-elite",
  "nb-sc-pacer",
  "asics-kayano",
  "asics-novablast",
  "asics-superblast",
  "asics-magicspeed",
  "asics-metaspeed",
  "mizuno-inspire",
  "mizuno-neo-vista",
  "mizuno-rebellion-flash-2",
  "mizuno-rebellion-pro-2",
  "hoka-bondi",
  "hoka-clifton",
  "hoka-mach-x-2",
  "hoka-skyward-x",
  "hoka-mach-6",
  "hoka-rocket-x-2",
  "saucony-endorphin-speed-4",
  "saucony-endorphin-pro-4",
  "saucony-endorphin-elite",
  "on-cloudmonster",
  "on-cloudmonster-hyper",
  "on-cloudsurfer-max",
  "on-cloudboom-max",
  "on-cloudboom-strike",
];

export default function PreviewPage() {
  const [draft, setDraft] = useState<Record<string, string | number> | null>(null);
  const [previewShoe, setPreviewShoeState] = useState<string | null>(null);

  useEffect(() => {
    getOnboardingDraft<Record<string, string | number>>().then(setDraft);
    getPreviewShoe()
      .then(async (savedShoe) => {
        const nextShoe =
          savedShoe && SHOES.includes(savedShoe)
            ? savedShoe
            : SHOES[Math.floor(Math.random() * SHOES.length)];

        setPreviewShoeState(nextShoe);

        if (nextShoe !== savedShoe) {
          await setPreviewShoe(nextShoe);
        }
      })
      .catch(console.error);
  }, []);

  const shoeLife = useMemo(() => {
    if (!draft?.shoeBrand || !draft?.shoeModel) return null;

    return calculateShoeLife(
      {
        userId: "draft",
        email: null,
        runnerNickname: null,
        motto: null,
        height: Number(draft.height ?? 0),
        weight: Number(draft.weight ?? 0),
        runningDistance: String(draft.runningDistance ?? ""),
        runningDistanceCustom: draft.runningDistanceCustom
          ? Number(draft.runningDistanceCustom)
          : null,
        runningType: String(draft.runningType ?? ""),
        runningPlace: null,
        shoePros: [],
        shoeCons: [],
        shoeAge: String(draft.shoeAge ?? ""),
        isRunning: true,
        onboardingCompleted: false,
      },
      {
        id: "draft",
        userId: "draft",
        brand: String(draft.shoeBrand),
        model: String(draft.shoeModel),
        purchaseDate: new Date().toISOString().slice(0, 10),
        initialMileage: 0,
        currentMileage: 0,
        notes: String(draft.shoeAge ?? ""),
        isActive: true,
      },
    );
  }, [draft]);

  if (!shoeLife || !previewShoe) {
    return <View style={styles.container} />;
  }

  const exceeded = shoeLife.remainingMonths === 0 && shoeLife.usagePercent === 0;

  return (
    <View style={styles.container}>
      <Image source={require("../../assets/web/logo.png")} style={styles.logo} />

      <Text style={styles.heading}>현재 러닝화 상태</Text>

      <View style={[styles.resultBanner, exceeded ? styles.resultBannerExceeded : null]}>
        <Text style={styles.resultText}>
          {exceeded ? (
            <Text style={styles.exceeded}>권장 수명을 초과했습니다</Text>
          ) : (
            <>
              교체까지 약
              <Text style={styles.resultNumber}> {shoeLife.remainingMonths} </Text>
              <Text>개월</Text>
            </>
          )}
        </Text>
      </View>

      <View style={styles.previewArea}>
        <Text style={styles.previewCopy}>당신의 러닝 스타일에 딱 맞는 러닝화 추천</Text>

        <View style={styles.previewImageFrame}>
          <Image
            source={{ uri: `${env.webBaseUrl}/preview-images/${previewShoe}.webp` }}
            style={styles.previewImage}
          />
          <Image
            blurRadius={14}
            source={{ uri: `${env.webBaseUrl}/preview-images/${previewShoe}.webp` }}
            style={styles.previewBlurImage}
          />
          <View style={styles.previewTint} />
          <View style={styles.lockWrap}>
            <View style={styles.lockBubble}>
              <Text style={styles.lockIcon}>🔒</Text>
            </View>
          </View>
        </View>

        <View style={styles.previewTextBlock}>
          <Text style={styles.previewTitle}>나랑 잘 맞는 러닝화는 무엇일까?</Text>
          <Text style={styles.previewBody}>
            기존 러닝화 수명 관리부터{"\n"}
            <Text style={styles.previewHighlight}>딱 맞는 러닝화 추천</Text>
            까지 한 번에!
          </Text>
        </View>
      </View>

      <Pressable onPress={() => router.push("/login")} style={styles.button}>
        <Text style={styles.buttonLabel}>3초 만에 시작하고 결과 보기 →</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 12,
    paddingTop: 20,
    alignItems: "center",
  },
  logo: {
    width: 100,
    height: 100,
    resizeMode: "contain",
    alignSelf: "flex-start",
  },
  heading: {
    color: theme.colors.textMuted,
    fontSize: 28,
    marginTop: 36,
  },
  resultBanner: {
    marginTop: 28,
    width: "88%",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    backgroundColor: "rgba(27,36,44,0.8)",
    paddingVertical: 16,
    alignItems: "center",
  },
  resultBannerExceeded: {
    borderColor: "#7f1d1d",
  },
  resultText: {
    color: theme.colors.textMuted,
    fontSize: 17,
  },
  exceeded: {
    color: "#b91c1c",
    fontWeight: "700",
  },
  resultNumber: {
    color: "#22c55e",
    fontSize: 32,
    fontWeight: "700",
  },
  previewArea: {
    marginTop: 54,
    alignItems: "center",
  },
  previewCopy: {
    color: theme.colors.textMuted,
    fontSize: 16,
    textAlign: "center",
    marginBottom: 24,
  },
  previewImageFrame: {
    width: 180,
    height: 180,
    borderRadius: 18,
    overflow: "hidden",
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  previewBlurImage: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 4,
    bottom: 12,
  },
  previewTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(47,57,65,0.26)",
  },
  lockWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  lockBubble: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(27,36,44,0.8)",
    alignItems: "center",
    justifyContent: "center",
  },
  lockIcon: {
    fontSize: 28,
  },
  previewTextBlock: {
    marginTop: 28,
    alignItems: "center",
  },
  previewTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "700",
    marginBottom: 12,
  },
  previewBody: {
    color: theme.colors.textMuted,
    fontSize: 15,
    lineHeight: 24,
    textAlign: "center",
  },
  previewHighlight: {
    color: "#22c55e",
    fontWeight: "700",
  },
  button: {
    marginTop: 60,
    minWidth: 238,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonLabel: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
});
