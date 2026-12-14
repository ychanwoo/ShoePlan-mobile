import { Redirect } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/common/Screen";
import { theme } from "@/constants/theme";
import { env } from "@/lib/env";
import { useAppState } from "@/providers/AppProvider";
import { getRecommendations } from "@/utils/recommendShoes";

function RecommendResultPage() {
  const { profile } = useAppState();
  const [isPreparing, setIsPreparing] = useState(true);
  const result = useMemo(() => getRecommendations(profile), [profile]);

  useEffect(() => {
    const timer = setTimeout(() => setIsPreparing(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (isPreparing) {
    return <RecommendationLoading />;
  }

  if (!result.bestMatch) {
    return (
      <Screen
        shoeTabs
        showBackButton={false}
        title="Result"
        contentStyle={styles.content}
      >
        <Text style={styles.empty}>
          결과를 불러올 수 없습니다. 다시 시도해 주세요.
        </Text>
      </Screen>
    );
  }

  return (
    <Screen
      shoeTabs
      showBackButton={false}
      title="Result"
      contentStyle={styles.content}
    >
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🏆 Best Match</Text>
        <Text style={styles.bestName}>{result.bestMatch.name}</Text>
        <View style={styles.bestImageWrap}>
          <Image
            source={{ uri: `${env.webBaseUrl}${result.bestMatch.image}` }}
            style={styles.bestImage}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🧠 Why this shoe?</Text>
        <View style={styles.reasonCard}>
          <Text style={styles.reasonText}>{result.reasonText}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🥈 Alternative Picks</Text>
        <View style={styles.altRow}>
          {result.alternatives.map((item) => (
            <View key={item.id} style={styles.altCard}>
              <Image
                source={{ uri: `${env.webBaseUrl}${item.image}` }}
                style={styles.altImage}
              />
              <View style={styles.altNameBox}>
                <Text numberOfLines={2} style={styles.altName}>
                  {item.name}
                </Text>
              </View>
              <Text style={styles.altTag}>{item.tags[0]} 중심</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.buttonRow}>
        <Pressable
          onPress={() =>
            Share.share({
              message: `ShoePlan 추천 결과 · ${result.bestMatch?.name}\nhttps://shoeplan.vercel.app`,
            })
          }
          style={styles.shareButton}
        >
          <Text style={styles.shareLabel}>Share</Text>
        </Pressable>
        <Pressable
          onPress={() => router.replace("/(tabs)/home")}
          style={[styles.homeButton, styles.homeButtonOffset]}
        >
          <Text style={styles.homeLabel}>Go to Home</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

function RecommendationLoading() {
  return (
    <View style={styles.loadingWrap}>
      <ActivityIndicator color={theme.colors.primary} size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.header,
  },
  content: {
    paddingTop: 46,
    paddingBottom: 132,
    gap: 24,
  },
  empty: {
    color: "#FFFFFF",
    textAlign: "center",
    marginTop: 80,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    color: "#CBD5E1",
    fontWeight: "600",
  },
  bestName: {
    color: "#CBD5E1",
    textAlign: "center",
    fontWeight: "300",
  },
  bestImageWrap: {
    alignItems: "center",
  },
  bestImage: {
    width: 150,
    height: 150,
    borderRadius: 8,
  },
  reasonCard: {
    borderRadius: 18,
    backgroundColor: "#242E35",
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  reasonText: {
    color: "#CBD5E1",
    lineHeight: 21,
  },
  altRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  altCard: {
    width: 110,
    alignItems: "center",
  },
  altImage: {
    width: 96,
    height: 96,
    borderRadius: 8,
  },
  altNameBox: {
    marginTop: 12,
    height: 38,
    justifyContent: "center",
  },
  altName: {
    color: "#CBD5E1",
    textAlign: "center",
    fontSize: 13,
    lineHeight: 19,
  },
  altTag: {
    color: "#5e967a",
    fontSize: 11,
    marginTop: 4,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 58,
    marginTop: 6,
  },
  shareButton: {
    width: 116,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#6B7280",
    alignItems: "center",
    justifyContent: "center",
  },
  shareLabel: {
    color: "#FFFFFF",
  },
  homeButton: {
    width: 116,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#1E7F4F",
    alignItems: "center",
    justifyContent: "center",
  },
  homeButtonOffset: {
    transform: [{ translateX: 8 }],
  },
  homeLabel: {
    color: "#FFFFFF",
  },
});

export default function RecommendationRoute() {
  const { loading, token } = useAppState();
  if (loading) return null;
  return token ? <RecommendResultPage /> : <Redirect href="/login" />;
}
