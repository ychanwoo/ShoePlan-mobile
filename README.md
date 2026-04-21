# ShoePlan Mobile

`/Users/ychanwoo/Projects/ShoePlan/shoe-plan` 웹 프로젝트를 기준으로 옮긴 Expo(React Native) 앱입니다.

구현 범위:

- Expo Router 기반 화면 구조
- `start -> steps -> preview -> login -> home/stats/shoe/profile`
- Google / Kakao / Naver OAuth
- 기존 웹 API(`/api/mobile/*`) 연동
- `users`, `user_profile` 기반 데이터 저장/조회
- 러닝화 추천 결과 화면
- 아웃솔 촬영/갤러리 업로드 흐름

## 설치

```bash
cd /Users/ychanwoo/Projects/ShoePlan-mobile
npm install --legacy-peer-deps
```

이미 `node_modules`가 복사되어 있다면 바로 실행해도 됩니다.

## 환경변수

`.env.example`을 참고해 `.env`를 채우세요.

필수 값:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_WEB_BASE_URL`
- `EXPO_PUBLIC_GOOGLE_CLIENT_ID`
- `EXPO_PUBLIC_NAVER_CLIENT_ID`
- `EXPO_PUBLIC_KAKAO_CLIENT_ID`

중요:

- `EXPO_PUBLIC_WEB_BASE_URL`은 현재 배포된 ShoePlan 웹 주소여야 합니다.
- 웹 쪽 OAuth callback(`/auth/google/callback` 등)이 앱 딥링크 `shoeplanexpo://auth-callback`으로 `mobileToken`을 넘기도록 이미 맞춰져 있습니다.

## 실행

```bash
cd /Users/ychanwoo/Projects/ShoePlan-mobile
npx expo start
```

바로 실행:

```bash
npm run android
npm run ios
```

## 검증

아래 검증을 통과했습니다.

- `npm run typecheck`
- `npx expo export --platform ios`
- `npx expo export --platform android`

## 구조

```text
app/
  (auth)/
    login.tsx
  (tabs)/
    home.tsx
    profile.tsx
    shoe.tsx
    stats.tsx
  steps/
    index.tsx
    preview.tsx
  shoe/
    outsole.tsx
    recommend/
      index.tsx
      result.tsx
  policy.tsx
  service.tsx
  contact.tsx
src/
  components/
  constants/
  data/
  lib/
  providers/
  services/
  storage/
  types/
  utils/
```

## 아웃솔 분석

카메라/갤러리 업로드 흐름과 결과 UI는 완성되어 있습니다.

현재 분석 로직은 웹 원본에 실제 비전 모델 서버가 없어서 휴리스틱 결과를 반환합니다. 나중에 실제 모델을 붙일 위치는 아래입니다.

- [src/providers/AppProvider.tsx](/Users/ychanwoo/Projects/ShoePlan-mobile/src/providers/AppProvider.tsx)
- [src/services/analysis.ts](/Users/ychanwoo/Projects/ShoePlan-mobile/src/services/analysis.ts)
