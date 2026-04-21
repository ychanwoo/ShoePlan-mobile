export const BRANDS = [
  "Nike",
  "Adidas",
  "Puma",
  "New Balance",
  "Asics",
  "Mizuno",
  "Hoka",
  "Saucony",
  "On",
] as const;

export const MODELS: Record<(typeof BRANDS)[number], string[]> = {
  Nike: ["Pegasus", "Vomero", "Zoom Fly", "Vaporfly", "Alphafly"],
  Adidas: [
    "Supernova Rise",
    "Adizero Boston",
    "Adizero Adios Pro 3",
    "Adizero EVO SL",
    "Adizero Adios Pro 4",
  ],
  Puma: [
    "Velocity Nitro",
    "Deviate Nitro",
    "Deviate Nitro Elite",
    "Fast-R Nitro Elite",
  ],
  "New Balance": [
    "Fresh Foam X 1080",
    "FuelCell SC Trainer",
    "FuelCell Rebel",
    "FuelCell SC Elite",
    "FuelCell SC Pacer",
  ],
  Asics: ["Gel-Kayano", "Novablast", "Superblast", "Magic Speed", "Metaspeed"],
  Mizuno: [
    "Wave Inspire",
    "Neo Vista",
    "Wave Rebellion Flash 2",
    "Wave Rebellion Pro 2",
  ],
  Hoka: ["Bondi", "Clifton", "Mach X2", "Skyward X", "Mach 6", "Rocket X2"],
  Saucony: ["Endorphin Speed 4", "Endorphin Pro 4", "Endorphin Elite"],
  On: [
    "Cloudmonster",
    "Cloudmonster Hyper",
    "Cloudsurfer Next",
    "Cloudboom Max",
    "Cloudboom Strike",
  ],
};

export const DISTANCE_OPTIONS = [
  "50km 미만",
  "50~100km",
  "100~200km",
  "200~300km",
  "300km 이상",
] as const;

export const RUNNING_TYPE_OPTIONS = [
  "LSD (Long Slow Distance)",
  "Tempo Run",
  "Interval Training / Race",
  "Mixed Running",
] as const;

export const RUNNING_PLACE_OPTIONS = [
  "Road (아스팔트)",
  "Track (트랙)",
  "Mixed (혼합)",
] as const;

export const SHOE_PROS_OPTIONS = [
  "쿠션감이 좋았다",
  "안정감이 있었다",
  "가볍게 느껴졌다",
  "반발력이 좋았다",
  "착용감이 편했다",
  "장거리 러닝에 편했다",
  "인터벌 러닝에 편했다",
  "통기성이 좋았다",
] as const;

export const SHOE_CONS_OPTIONS = [
  "쿠션이 부족했다",
  "쿠션이 너무 말랑했다",
  "발볼이 좁았다",
  "발볼이 넓었다",
  "발목 안정감이 부족했다",
  "무게가 무거웠다",
  "반발력이 아쉬웠다",
  "착·탈이 불편했다",
] as const;

export const DEFAULT_ANALYSIS_BUCKET = "outsole-images";

export type Brand = (typeof BRANDS)[number];
