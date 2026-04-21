import { calculateShoeLife } from "./calculateShoeLife";
import { OutsoleModelAdapter } from "@/types/domain";

export const heuristicOutsoleAdapter: OutsoleModelAdapter = async ({
  profile,
  shoe,
  publicImageUrl,
}) => {
  const life = calculateShoeLife(profile, shoe);
  const usagePercent = life?.usagePercent ?? 0;

  const dominantWearSide =
    usagePercent >= 80 ? "outside" : usagePercent >= 45 ? "balanced" : "unknown";
  const wearSeverity =
    usagePercent >= 80 ? "high" : usagePercent >= 45 ? "medium" : "low";

  return {
    dominantWearSide,
    wearSeverity,
    confidence: 0.34,
    summary:
      "현재는 딥러닝 모델 연결 전 기본 분석기입니다. 업로드 플로우, 저장소 연동, 결과 저장 구조는 준비되어 있고 추후 모델 추론 결과만 이 자리에 연결하면 됩니다.",
    recommendation:
      dominantWearSide === "outside"
        ? "외측 마모 경향으로 분류되었습니다. 차기 모델 연결 후 정확도를 높이고, 현재는 쿠셔닝 저하 여부와 착지 패턴을 함께 확인하세요."
        : dominantWearSide === "balanced"
          ? "큰 편마모 없이 중간 수준 사용으로 보입니다. 다음 촬영 때는 뒤꿈치와 전족부가 모두 보이게 정면으로 찍어주세요."
          : "모델 연결 전 단계라 마모 방향은 보수적으로 표시됩니다. 이 어댑터만 교체하면 실제 추론 결과로 바로 대체할 수 있습니다.",
    modelVersion: "stub-heuristic-v1",
    rawOutput: {
      usagePercent,
      publicImageUrl: publicImageUrl ?? null,
      note: "Replace heuristicOutsoleAdapter with your deep learning inference adapter.",
    },
  };
};
