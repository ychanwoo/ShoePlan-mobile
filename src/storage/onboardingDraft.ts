import AsyncStorage from "@react-native-async-storage/async-storage";

const DRAFT_KEY = "shoeplan:onboarding-draft";

export async function getOnboardingDraft<T>() {
  const raw = await AsyncStorage.getItem(DRAFT_KEY);
  return raw ? (JSON.parse(raw) as T) : null;
}

export async function setOnboardingDraft<T>(value: T) {
  await AsyncStorage.setItem(DRAFT_KEY, JSON.stringify(value));
}

export async function clearOnboardingDraft() {
  await AsyncStorage.removeItem(DRAFT_KEY);
}
