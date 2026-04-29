import AsyncStorage from "@react-native-async-storage/async-storage";

const DRAFT_KEY = "shoeplan:onboarding-draft";
const PREVIEW_SHOE_KEY = "shoeplan:preview-shoe";

export async function getOnboardingDraft<T>() {
  const raw = await AsyncStorage.getItem(DRAFT_KEY);
  return raw ? (JSON.parse(raw) as T) : null;
}

export async function setOnboardingDraft<T>(value: T) {
  await AsyncStorage.setItem(DRAFT_KEY, JSON.stringify(value));
}

export async function clearOnboardingDraft() {
  await AsyncStorage.multiRemove([DRAFT_KEY, PREVIEW_SHOE_KEY]);
}

export async function getPreviewShoe() {
  return AsyncStorage.getItem(PREVIEW_SHOE_KEY);
}

export async function setPreviewShoe(value: string) {
  await AsyncStorage.setItem(PREVIEW_SHOE_KEY, value);
}
