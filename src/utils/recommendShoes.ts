import { SHOES_DB } from "@/data/shoes";
import { RecommendResult, RunnerProfile, ShoeRecommendation } from "@/types/domain";

export function getRecommendations(profile: RunnerProfile | null): RecommendResult {
  if (!profile) {
    return {
      bestMatch: null,
      alternatives: [],
      reasonText: "프로필을 먼저 저장하면 러닝 스타일 기반 추천 결과를 볼 수 있어요.",
    };
  }

  const scoredShoes: ShoeRecommendation[] = SHOES_DB.map((shoe) => ({
    ...shoe,
    score: 0,
    matchedReasons: [],
  }));

  scoredShoes.forEach((shoe) => {
    if (profile.runningPlace && shoe.tags.includes(profile.runningPlace)) {
      shoe.score += 5;
    }

    if (
      profile.shoeCons.includes("쿠션이 부족했다") &&
      shoe.tags.includes("맥스쿠션")
    ) {
      shoe.score += 15;
      shoe.matchedReasons.push("풍부한 쿠셔닝으로 충격 완화");
    }
    if (
      profile.shoeCons.includes("쿠션이 너무 말랑했다") &&
      shoe.tags.includes("단단한쿠션")
    ) {
      shoe.score += 10;
      shoe.matchedReasons.push("너무 무르지 않은 탄탄한 쿠션");
    }
    if (
      profile.shoeCons.includes("발볼이 좁았다") &&
      shoe.tags.includes("발볼넓음")
    ) {
      shoe.score += 15;
      shoe.matchedReasons.push("여유로운 발볼 공간");
    }
    if (
      profile.shoeCons.includes("발볼이 넓었다") &&
      shoe.tags.includes("안정감")
    ) {
      shoe.score += 10;
      shoe.matchedReasons.push("발을 흔들림 없이 안정적으로 잡아주는 핏");
    }
    if (
      profile.shoeCons.includes("발목 안정감이 부족했다") &&
      (shoe.tags.includes("안정감") || shoe.tags.includes("발목안정"))
    ) {
      shoe.score += 15;
      shoe.matchedReasons.push("발목 무너짐을 꽉 잡아주는 뛰어난 안정성");
    }
    if (
      profile.shoeCons.includes("무게가 무거웠다") &&
      (shoe.tags.includes("경량성") || shoe.tags.includes("가벼움"))
    ) {
      shoe.score += 15;
      shoe.matchedReasons.push("가벼운 무게로 피로감 감소");
    }
    if (
      profile.shoeCons.includes("반발력이 아쉬웠다") &&
      shoe.tags.includes("반발력")
    ) {
      shoe.score += 15;
      shoe.matchedReasons.push("더 경쾌한 추진력 제공");
    }

    if (
      profile.shoeCons.includes("착·탈이 불편했다") &&
      (shoe.tags.includes("편안함") || shoe.tags.includes("데일리"))
    ) {
      shoe.score += 5;
      shoe.matchedReasons.push("언제든 편하게 신고 벗기 좋은 데일리화 특성");
    }

    if (
      profile.shoePros.includes("쿠션감이 좋았다") &&
      (shoe.tags.includes("맥스쿠션") || shoe.tags.includes("말랑한쿠션"))
    ) {
      shoe.score += 10;
      shoe.matchedReasons.push("기존에 만족하셨던 풍성한 쿠션감 유지");
    }
    if (
      profile.shoePros.includes("안정감이 있었다") &&
      shoe.tags.includes("안정감")
    ) {
      shoe.score += 10;
      shoe.matchedReasons.push("만족하셨던 든든한 안정감과 지지력 유지");
    }
    if (
      profile.shoePros.includes("가볍게 느껴졌다") &&
      (shoe.tags.includes("경량성") || shoe.tags.includes("가벼움"))
    ) {
      shoe.score += 10;
      shoe.matchedReasons.push("만족하셨던 깃털 같은 가벼움 유지");
    }
    if (
      profile.shoePros.includes("반발력이 좋았다") &&
      shoe.tags.includes("반발력")
    ) {
      shoe.score += 10;
      shoe.matchedReasons.push("뛰어난 반발력으로 경쾌한 러닝 감각 유지");
    }
    if (
      profile.shoePros.includes("착용감이 편했다") &&
      shoe.tags.includes("편안함")
    ) {
      shoe.score += 10;
      shoe.matchedReasons.push("발을 부드럽게 감싸는 우수한 착용감 유지");
    }
    if (
      profile.shoePros.includes("장거리 러닝에 편했다") &&
      shoe.tags.includes("장거리")
    ) {
      shoe.score += 10;
      shoe.matchedReasons.push("장거리 러닝에 최적화된 편안한 설계 적용");
    }
    if (
      profile.shoePros.includes("인터벌 러닝에 편했다") &&
      shoe.tags.includes("인터벌")
    ) {
      shoe.score += 10;
      shoe.matchedReasons.push("스피드 훈련에 적합한 폭발적 퍼포먼스 발휘");
    }
    if (
      profile.shoePros.includes("통기성이 좋았다") &&
      (shoe.tags.includes("경량성") || shoe.tags.includes("인터벌"))
    ) {
      shoe.score += 5;
      shoe.matchedReasons.push("열 배출이 탁월한 쾌적한 통풍성 유지");
    }
  });

  scoredShoes.sort((a, b) => b.score - a.score);

  const bestMatch = scoredShoes[0] ?? null;
  const alternatives = [scoredShoes[1], scoredShoes[2]].filter(Boolean);
  const reasonText = bestMatch
    ? bestMatch.matchedReasons.length > 0
      ? `입력하신 러닝 스타일을 분석한 결과입니다. ${bestMatch.matchedReasons.slice(0, 3).join(", ")}해주는 느낌을 받을 수 있습니다.`
      : "입력하신 데이터 기준 해당 러닝화가 전반적으로 잘 맞을 확률이 높은 러닝화입니다."
    : "추천 결과가 아직 없어요.";

  return { bestMatch, alternatives, reasonText };
}
