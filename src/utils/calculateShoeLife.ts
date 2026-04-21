import { RunnerProfile, RunningShoe, ShoeLifeResult } from "@/types/domain";

const modelBaseLife: Record<string, number> = {
  Pegasus: 700,
  Vomero: 750,
  "Zoom Fly": 600,
  Vaporfly: 400,
  Alphafly: 350,
  "Adizero Boston": 650,
  "Adizero Adios Pro 3": 400,
  "Adizero EVO SL": 550,
  "Adizero Adios Pro 4": 400,
  "Supernova Rise": 700,
  "Velocity Nitro": 700,
  "Deviate Nitro": 600,
  "Deviate Nitro Elite": 400,
  "Fast-R Nitro Elite": 350,
  "Fresh Foam X 1080": 750,
  "FuelCell SC Trainer": 650,
  "FuelCell Rebel": 550,
  "FuelCell SC Elite": 400,
  "FuelCell SC Pacer": 350,
  "Gel-Kayano": 800,
  Novablast: 700,
  Superblast: 650,
  "Magic Speed": 500,
  Metaspeed: 400,
  "Wave Inspire": 750,
  "Neo Vista": 650,
  "Wave Rebellion Flash 2": 500,
  "Wave Rebellion Pro 2": 400,
  Bondi: 750,
  Clifton: 700,
  "Mach X2": 550,
  "Skyward X": 650,
  "Mach 6": 550,
  "Rocket X2": 400,
  "Endorphin Speed 4": 600,
  "Endorphin Pro 4": 400,
  "Endorphin Elite": 350,
  Cloudmonster: 700,
  "Cloudmonster Hyper": 600,
  "Cloudsurfer Next": 700,
  "Cloudboom Max": 400,
  "Cloudboom Strike": 350,
};

const distanceMap: Record<string, number> = {
  "50km 미만": 25,
  "50~100km": 75,
  "100~200km": 150,
  "200~300km": 250,
  "300km 이상": 350,
};

export function calculateShoeLife(
  profile: RunnerProfile | null,
  shoe: RunningShoe | null,
): ShoeLifeResult | null {
  if (!profile || !shoe) return null;

  let recommendedLife = modelBaseLife[shoe.model] ?? 650;

  if ((profile.weight ?? 0) >= 85) recommendedLife *= 0.85;
  else if ((profile.weight ?? 0) >= 75) recommendedLife *= 0.9;
  else if ((profile.weight ?? 0) <= 55 && profile.weight !== null) {
    recommendedLife *= 1.05;
  }

  if (profile.runningType?.startsWith("Interval")) recommendedLife *= 0.9;
  else if (profile.runningType === "Tempo Run") recommendedLife *= 0.95;
  else if (profile.runningType?.startsWith("LSD")) recommendedLife *= 1.05;

  recommendedLife = Math.round(recommendedLife);

  const monthlyDistance =
    profile.runningDistance === "직접입력"
      ? Number(profile.runningDistanceCustom ?? 0)
      : distanceMap[profile.runningDistance ?? ""] ?? 0;

  let baseAccumulated = shoe.currentMileage;
  if (baseAccumulated <= 0) {
    const monthMap: Record<string, number> = {
      "0개월": 0,
      "1개월": 1,
      "3개월": 3,
      "6개월": 6,
      "9개월": 9,
      "12개월": 12,
      "18개월": 18,
      "24개월 이상": 24,
    };
    const monthsUsed = monthMap[profile.shoeAge ?? shoe.notes ?? ""] ?? 1;
    baseAccumulated = monthlyDistance * monthsUsed;
  }

  let passedDays = 0;
  if (profile.updatedAt && profile.isRunning !== false) {
    const diff =
      new Date().getTime() - new Date(profile.updatedAt).getTime();
    passedDays = Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
  }

  const usedDistance = Math.round(baseAccumulated + monthlyDistance / 30 * passedDays);
  const remainingKilometers = Math.max(0, recommendedLife - usedDistance);
  const exceeded = remainingKilometers <= 0;
  const usedPercent = exceeded
    ? 100
    : Math.round((usedDistance / recommendedLife) * 100);
  const usagePercent = exceeded ? 0 : Math.max(0, 100 - usedPercent);
  const remainingMonths =
    remainingKilometers > 0 && monthlyDistance > 0
      ? Math.ceil(remainingKilometers / monthlyDistance)
      : 0;

  return {
    recommendedLife,
    usedDistance,
    usagePercent,
    remainingMonths,
    remainingKilometers,
  };
}
