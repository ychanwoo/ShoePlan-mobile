import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";

const key = "shoeplan.session.v2";
export async function getMobileToken() {
  // Old bearer tokens and local image results are not scoped to the new session.
  await AsyncStorage.multiRemove([
    "shoeplan:mobile-token",
    "shoeplan:analysis-history",
  ]);
  return SecureStore.getItemAsync(key);
}
export const setMobileToken = (token: string) =>
  SecureStore.setItemAsync(key, token, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
export const clearMobileToken = () => SecureStore.deleteItemAsync(key);
export const getLastLoggedInProvider = () =>
  AsyncStorage.getItem("shoeplan:last-provider");
export const setLastLoggedInProvider = (provider: string) =>
  AsyncStorage.setItem("shoeplan:last-provider", provider);
