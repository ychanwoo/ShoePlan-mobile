# ShoePlan Mobile

러닝화마다 주행거리와 훈련 비중을 기록하고, 남은 수명과 밑창 마모 패턴을 확인하는 iOS·Android 앱입니다. Expo SDK 55, React Native, Expo Router로 화면을 구성합니다. [ShoePlan 웹](https://github.com/ychanwoo/ShoePlan)의 API와 계정을 공유합니다.

[모바일 작업 범위](https://github.com/ychanwoo/shoeplan-mobile/issues/1) · [웹 서비스](https://shoeplan.vercel.app) · [아웃솔 평가 기록](https://github.com/ychanwoo/ShoePlan/blob/main/docs/outsole-analysis-evaluation.md)

## 처음 실행하기

Node.js 22, npm, Xcode와 CocoaPods 또는 Android Studio와 Android SDK가 필요합니다. Expo 개발 빌드를 사용합니다. 앱과 웹은 각각 별도 저장소에서 관리합니다.

```bash
cd /Users/ychanwoo/Projects/ShoePlan-mobile
npm ci
npm test
npm run typecheck
npx expo install --check
npx expo-doctor
```

### 로그인 전까지 확인

1. iOS에서는 Xcode의 Simulator를 열고 iPhone 17 Pro를 선택한 뒤 `npm run ios`를 실행합니다.
2. Android에서는 Android Studio의 Device Manager에서 Pixel_7을 시작하고 `npm run android`를 실행합니다. 터미널에서 Java를 찾지 못하면 아래 설정을 먼저 적용합니다.

```bash
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
export ANDROID_HOME="$HOME/Library/Android/sdk"
export PATH="$ANDROID_HOME/platform-tools:$PATH"
```

두 기기를 함께 쓸 때는 첫 번째 터미널에서 Metro를 유지하고, 두 번째 명령에 `-- --no-bundler`를 붙입니다. 이미 설치된 앱을 다시 실행할 때는 `npm start` 후 `i` 또는 `a`를 누릅니다. 네이티브 의존성이나 앱 권한을 바꿨다면 다시 빌드합니다.

시작 화면에서 **교체 타이밍 확인하기**를 선택한 뒤 신체 정보, 월간 거리, 러닝 유형별 비중, 브랜드·모델, 사용 기간을 입력합니다. 합계가 100%가 되지 않으면 다음 단계로 넘어갈 수 없습니다. 미리보기에는 예상 수명과 흐린 추천 이미지가 표시됩니다. **기존 계정으로 로그인**은 저장된 설문 초안을 적용하지 않습니다.

### 웹 배포 전에 로그인 테스트

웹 저장소에도 `feat/align-mobile-with-shoeplan-web` 변경이 있어야 합니다. 웹의 로컬 설정에 등록된 콜백이 `http://localhost:3000/auth/{provider}/callback`인지 확인하세요. 이 Mac에 설정된 웹 환경이 운영 DB와 연결된 경우 로컬에서도 로그인과 저장이 실제로 반영됩니다. 별도 테스트 계정과 공개 가능한 사진만 사용하세요.

첫 번째 터미널에서 웹 API를 실행합니다. 기존 서버가 같은 브랜치에서 실행 중이면 그대로 사용합니다.

```bash
cd /Users/ychanwoo/Projects/ShoePlan/shoe-plan
npm run dev -- --port 3000
```

두 번째 터미널에서 기존 Metro를 종료하고 아래처럼 실행합니다. Android의 포트 연결은 에뮬레이터가 켜져 있을 때만 필요합니다.

```bash
cd /Users/ychanwoo/Projects/ShoePlan-mobile
adb reverse tcp:3000 tcp:3000
EXPO_PUBLIC_WEB_BASE_URL=http://localhost:3000 npm start -- --clear
```

매번 주소를 입력하지 않으려면 앱의 Git 추적 대상에서 제외된 `.env.development.local` 파일에 `EXPO_PUBLIC_WEB_BASE_URL=http://localhost:3000` 한 줄을 둡니다. 개발 중에는 웹 서버도 실행한 상태로 유지합니다. 웹 배포가 끝나면 이 줄을 삭제하고 Metro를 다시 시작하세요.

시뮬레이터와 에뮬레이터에서 기존 개발 빌드를 엽니다. 실기기에서는 기기의 localhost가 Mac을 가리키지 않으므로 웹 배포 후 운영 HTTPS 주소로 확인합니다. 앱의 기본 주소는 `https://shoeplan.vercel.app`입니다. 운영 빌드에서 다른 주소는 허용하지 않습니다. 앱에 Supabase 서비스 키, OAuth 클라이언트 비밀키, Render 인증 키를 넣지 않습니다.

### 로그인 문제 확인

| 증상 | 먼저 확인할 항목 |
| --- | --- |
| 로그인 버튼을 누르자마자 404 | 선택한 웹 서버에 `POST /api/mobile/session` 경로가 있는지 확인합니다. |
| 로컬 서버 연결 실패 | Mac에서 웹 서버가 3000번 포트를 쓰는지, Android에서 포트 연결을 설정했는지 확인합니다. |
| 인증 제공자 화면에서 리디렉션 오류 | 해당 제공자의 등록된 콜백과 서버에서 생성한 주소의 프로토콜, 호스트, 포트, 경로가 일치하는지 확인합니다. |
| 앱 복귀 후 인증 만료 | 이전 브라우저 창을 닫고 앱에서 새 요청을 시작합니다. 인증 코드와 요청 확인값은 재사용할 수 없습니다. |

아래 요청은 로그인 시도나 세션을 만들지 않고 경로 유무를 확인합니다. 올바른 경로는 빈 요청을 거절하며 400과 JSON을 반환합니다.

```bash
curl -sS -o /dev/null -w '%{http_code} %{content_type}\n' -H 'Content-Type: application/json' -d '{}' http://localhost:3000/api/mobile/session
```

## 화면별 확인 기준

| 화면 | 확인할 동작 |
| --- | --- |
| 로그인 | Google·카카오·네이버 각각 승인, 취소, 재시도, 재실행 후 세션 복원, 로그아웃 후 뒤로 가기 |
| Home | 기존 신발 두 켤레에서 **신발 추가**를 눌러 템포런용 신발을 등록합니다. 선택 시트에 세 켤레가 표시되고 전환 시 각각의 거리가 유지되는지 확인합니다. |
| Stats | 별칭, 훈련 비중, 휴식 상태를 바꾼 뒤 홈과 웹에서 비교합니다. 새 신발 교체를 취소하면 누적 거리를 유지해야 합니다. 초기화 확인은 테스트용 신발만 사용합니다. |
| Shoe | 리포트를 좌우로 넘기고 세 단계 추천을 완료한 뒤 추천 이미지와 대안을 확인합니다. |
| Outsole Analysis | 카메라와 앨범으로 좌우 한 장씩 추가합니다. 권한 거절, 취소, 교체, 좌우 전환을 확인합니다. 한쪽만 재촬영할 때 반대쪽은 유지돼야 합니다. 성공하면 결과와 신뢰도를 확인하고 앱을 다시 열어 최근 결과를 조회합니다. |
| Profile | 별명과 좌우명 저장, 약관·개인정보·문의 링크, 로그아웃을 확인합니다. |

수명은 등록한 신발의 월간 거리와 경과 일수로 계산한 추정치입니다. 휴식 중에는 거리가 늘어나지 않습니다. 예를 들어 체중 65kg, Novablast, 이지런 100%, 누적 246km라면 예상 수명 700km 중 454km가 남아 65%로 표시됩니다. 아웃솔 신뢰도는 사진에 대한 모델 점수입니다. 분석 성공 시 계정의 최근 결과가 바뀌며, 신발별로 별도의 분석 이력을 저장하지 않습니다.

## 배포 순서

1. 웹에서 `npm test`, `npm run lint`, `npm run build`를 실행하고 웹 변경을 먼저 배포합니다. 기존 웹 세션·로그인 시도 테이블을 재사용합니다. 이번 변경에 별도 SQL은 없습니다.
2. `POST /api/mobile/session`에서 로그인 요청을 만들고 시스템 브라우저에서 인증합니다. 앱은 `shoeplanexpo://auth-callback`에서 받은 코드·상태와 앱에 보관한 일회성 검증값으로 서버 세션을 발급받습니다. SecureStore에 저장한 세션으로 기존 웹 API를 호출합니다. 이전 버전의 로그인 토큰은 마이그레이션하지 않아 다시 로그인해야 합니다.
3. 실제 계정으로 위 표를 확인합니다. 정상 사진과 한쪽 재촬영을 모두 확인하고 공유 텍스트에 비공개 사진 URL이 포함되지 않는지 봅니다. 분석은 웹 서버가 Render로 전달합니다.
4. `npx expo export --platform ios --platform android`로 번들을 검사합니다. 이 작업은 스토어에 제출할 서명된 파일을 만들지 않습니다.
5. 앱 식별자 `com.shoeplan.mobile` 소유권, iOS 팀·인증서, Android 업로드 키와 배포 서명, 버전 번호를 확인합니다. 개발용 키는 배포에 사용하지 않습니다. 실기기 카메라·권한·콜백, 소셜 로그인 심사 조건, 계정 삭제 동선, 개인정보 고지, 의존성 경고를 확인하고 TestFlight와 Play 내부 테스트를 거칩니다.

## 회귀 검사

`npm test`는 서버에 연결하지 않고 러닝 비중, 모델별 계산, 거리 보존, 추천 결과와 요청 형식을 검사합니다. 웹 저장소에서 로그인 검증값 불일치·재사용 거부와 기존 쿠키 경로를 별도로 검사합니다. 두 저장소에서 신발 목록 또는 수명 계수를 변경하면 동일한 예시로 교차 확인하세요.

웹 저장소도 체크아웃했다면 앱 폴더에서 아래 명령을 실행하세요. 양쪽의 실제 TypeScript 계산 함수를 불러와 42개 모델의 월간 거리·훈련 비중·체중·휴식 조합 12,096건과 추천 설문 조합 300건을 비교합니다. 두 구현의 일치 여부를 검사하며, 신발 수명 예측 자체의 정확도를 측정하는 검사는 아닙니다.

```bash
node scripts/compare-web.cjs ../ShoePlan/shoe-plan
```
