import AsyncStorage from "@react-native-async-storage/async-storage";

const MOBILE_TOKEN_KEY = "shoeplan:mobile-token";
const LAST_LOGIN_KEY = "shoeplan:last-provider";

export async function getMobileToken() {
  return AsyncStorage.getItem(MOBILE_TOKEN_KEY);
}

export async function setMobileToken(token: string) {
  await AsyncStorage.setItem(MOBILE_TOKEN_KEY, token);
}

export async function clearMobileToken() {
  await AsyncStorage.removeItem(MOBILE_TOKEN_KEY);
}

export async function getLastLoggedInProvider() {
  return AsyncStorage.getItem(LAST_LOGIN_KEY);
}

export async function setLastLoggedInProvider(provider: string) {
  await AsyncStorage.setItem(LAST_LOGIN_KEY, provider);
}
