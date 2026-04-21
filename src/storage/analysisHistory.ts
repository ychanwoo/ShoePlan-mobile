import AsyncStorage from "@react-native-async-storage/async-storage";
import { OutsoleAnalysis } from "@/types/domain";

const ANALYSIS_HISTORY_KEY = "shoeplan:analysis-history";

export async function getAnalysisHistory() {
  const raw = await AsyncStorage.getItem(ANALYSIS_HISTORY_KEY);
  return raw ? (JSON.parse(raw) as OutsoleAnalysis[]) : [];
}

export async function setAnalysisHistory(value: OutsoleAnalysis[]) {
  await AsyncStorage.setItem(ANALYSIS_HISTORY_KEY, JSON.stringify(value));
}
