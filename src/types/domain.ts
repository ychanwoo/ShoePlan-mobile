export type RunningDistance = string;
export type RunningType = string;
export type RunningPlace = string;

export interface RunnerProfile {
  userId: string;
  email: string | null;
  runnerNickname: string | null;
  motto: string | null;
  height: number | null;
  weight: number | null;
  runningDistance: RunningDistance | null;
  runningDistanceCustom: number | null;
  runningType: RunningType | null;
  runningPlace: RunningPlace | null;
  shoePros: string[];
  shoeCons: string[];
  shoeAge: string | null;
  isRunning: boolean | null;
  onboardingCompleted: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface RunningShoe {
  id: string;
  userId: string;
  brand: string;
  model: string;
  purchaseDate: string;
  initialMileage: number;
  currentMileage: number;
  notes: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type WearSide = "inside" | "outside" | "balanced" | "unknown";
export type WearSeverity = "low" | "medium" | "high";

export interface OutsoleAnalysis {
  id: string;
  userId: string;
  shoeId: string | null;
  imageUrl: string | null;
  localImageUri?: string | null;
  dominantWearSide: WearSide;
  wearSeverity: WearSeverity;
  confidence: number;
  summary: string;
  recommendation: string;
  modelVersion: string;
  rawOutput?: Record<string, unknown> | null;
  createdAt?: string;
}

export interface NewShoeInput {
  brand: string;
  model: string;
  purchaseDate: string;
  initialMileage: number;
  currentMileage?: number;
  notes?: string | null;
  isActive?: boolean;
}

export interface ProfileFormInput {
  runnerNickname: string | null;
  motto: string | null;
  height: number | null;
  weight: number | null;
  runningDistance: string | null;
  runningDistanceCustom: number | null;
  runningType: string | null;
  runningPlace: string | null;
  shoePros: string[];
  shoeCons: string[];
  onboardingCompleted?: boolean;
}

export interface ShoeLifeResult {
  recommendedLife: number;
  usedDistance: number;
  usagePercent: number;
  remainingMonths: number;
  remainingKilometers: number;
}

export interface ShoeRecommendation {
  id: string;
  name: string;
  brand: string;
  tags: string[];
  description: string;
  image: string;
  score: number;
  matchedReasons: string[];
}

export interface RecommendResult {
  bestMatch: ShoeRecommendation | null;
  alternatives: ShoeRecommendation[];
  reasonText: string;
}

export interface OutsoleModelInput {
  imageUri: string;
  publicImageUrl?: string | null;
  profile: RunnerProfile | null;
  shoe: RunningShoe | null;
}

export interface OutsoleModelOutput {
  dominantWearSide: WearSide;
  wearSeverity: WearSeverity;
  confidence: number;
  summary: string;
  recommendation: string;
  modelVersion: string;
  rawOutput?: Record<string, unknown>;
}

export type OutsoleModelAdapter = (
  input: OutsoleModelInput,
) => Promise<OutsoleModelOutput>;
