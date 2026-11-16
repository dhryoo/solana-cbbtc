// MWA가 지갑에 표시할 dApp 메타데이터.
// uri 는 dhryoo.cloud: Seed Vault Wallet 1.19 가 seeker-btcfi.app 은 어떤 트랜잭션이든 "스캠 사이트"로
// 강제 차단했고(서명만 통과, 2026-10), dhryoo.cloud 는 "인식하지 못한 사이트" 경고 + 신뢰 스위치만 뜬다
// (2026-11 실기기 스왑 확인). uri 를 빼면 지갑이 앱 이름을 "Unknown" 으로 보여 심사(WAL-005)에 거절된다.
// dhryoo.cloud 는 공용 서버(nginx)가 assetlinks.json·icon.png 를 서빙 — docs/ push 로는 갱신되지 않는다.
// ICO 아이콘은 지갑이 못 읽어 "?" 로 나왔다.

export const APP_IDENTITY = {
    name: "Solana cbBTC",
    uri: "https://dhryoo.cloud",
    icon: "icon.png",
} as const;

// 버전 알림 (UpdateCheckService) 가 폴링할 GitHub repo. no-backend 정책 하에서 GitHub Releases
// API 가 사실상 버전 레지스트리. tag 가 latest 가 되는 시점 = dApp Store 승인 후 우리가 `gh release
// create v0.x.y` 누르는 순간. 그래야 사용자에게 "받을 수 있을 때" 만 배너가 뜸.
export const RELEASES_REPO_OWNER = "dhryoo";
export const RELEASES_REPO_NAME = "solana-cbbtc";

// "업데이트하러 가기" 버튼이 여는 URL. dApp Store 는 웹 리스팅 URL 이 없어 앱 딥링크를 쓴다.
// dApp Store 가 없는 기기에서는 열리지 않으므로 UpdateDetailModal 이 GitHub Release 페이지로 대체한다.
export const DAPP_STORE_LISTING_URL: string | null = "solanadappstore://details?id=com.seekerbtcfi.app";

// 개인정보처리방침·이용약관(EULA). dApp Store 개발자 계약 2.1조가 앱 안에서 쉽게 찾을 수 있는 링크를
// 요구한다(v0.5.8 LEG-002/LEG-003 거절). identity 도메인과 같은 dhryoo.cloud 에서 서빙.
export const PRIVACY_POLICY_URL = "https://dhryoo.cloud/privacy-policy";
export const TERMS_OF_USE_URL = "https://dhryoo.cloud/terms-of-use";
