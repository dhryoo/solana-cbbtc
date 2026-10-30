# Release notes — v0.5.5 (versionCode 28)

dApp Store 제출 시 "release notes / What's new" 필드에 아래 영문 블록을 복사.
이번 릴리스도 **영어만** 작성한다 (스토어 리스팅 로케일 렌더링 여부가 아직 미검증).

스토어 배포본이 **v0.5.4(versionCode 27)** 이므로 이번 업데이트는 **0.5.4 → 0.5.5** 입니다.
patch 범프 사유: **긴급 수정** — Seed Vault Wallet 1.19(2026-10 업데이트)가 앱의 MWA identity 도메인
`seeker-btcfi.app` 을 "Scam site detected" 로 판정해 **모든 서명을 강제 차단**(넘어갈 방법 없음).
identity 에서 uri/icon 을 빼면 넘어갈 수 있는 "unrecognized site" 경고만 뜬다(실기기 비교 확인).
새 권한·새 네이티브 모듈·새 네트워크 호스트 **없음**. 자금 경로 로직 변경 **없음**.

## English (en)

```
v0.5.5 — Signing works again with Seed Vault Wallet

• Fixed: after a recent Seed Vault Wallet update, every swap, lending and Lightning signature from this app was blocked with "Scam site detected". The app now connects without a website address, so signing works again.
• Your wallet now shows an "unrecognized site" notice with an "I trust this site" switch before each signature, because this is a phone app, not a website. Each signing screen in the app explains when it is safe to turn the switch on: only for an action you just started here, after checking the amounts.
• If your wallet asks you to connect again after updating, tap Connect once.

Self-custody as always — keys stay in Seed Vault, no backend or trackers, no app fee.
```

## dApp Store 심사 노트 (reviewer notes / "Notes for review" 에 영문 입력)

```
REVIEWER NOTES — Solana cbBTC (com.seekerbtcfi.app), v0.5.5 (versionCode 28)

WHY THIS RELEASE
- Since Seed Vault Wallet 1.19, every signing request from v0.5.4 was hard-blocked with "Scam site detected" (no override). The block is tied to the MWA identity uri domain (https://seeker-btcfi.app, which we own and which serves a valid /.well-known/assetlinks.json for this package and release certificate). It is not in https://seeker-blocklist.solflare.com/.
- On-device comparison with release-signed builds: identity with the uri -> hard block; identity with only { name: "Solana cbBTC" } -> Seed Vault's soft "unrecognized site" warning with an "I trust this site" switch, and the transaction is approved normally after the user turns it on.
- v0.5.5 therefore sends identity { name } only. We are reporting the false positive to Solflare and will restore the uri once it is lifted.

WHAT YOU WILL SEE WHEN TESTING
- Seed Vault shows "This domain is a site Solflare doesn't recognize…" with an "I trust this site" switch and an empty App row on each signature. Turn the switch on, check the amounts, then approve.
- The app explains this in one line on every screen that opens the wallet (swap confirm/retry, the four Earn forms, Lightning pay/receive) and in About > Troubleshooting.

WHAT CHANGED SINCE THE LIVE BUILD (v0.5.4, versionCode 27)
- MWA identity: uri and icon removed (name only). No change to transaction construction or any money-path logic.
- UI: an informational hint before signing (4 languages) and a troubleshooting entry.
- NO new permissions, native modules, third-party SDKs or network hosts. No analytics, tracker, ad SDK or backend. Fully non-custodial.
```

## 빌드 전 필수 확인

- **publisher 지갑 SOL 잔액 ≥ 0.05 SOL.** Release NFT 민팅 rent 부족 시 publish 실패 + versionCode 소모 (v0.4.3, v0.5.0).
- **stale 번들 주의.** 빌드 전 `rm -rf android/app/build` 후 빌드. 설정 화면 버전이 0.5.5 인지 확인.
- **업데이트 후 첫 서명:** identity 가 바뀌어 기존 auth token 이 거부될 수 있다. 앱은 토큰을 지우고 연결 전 상태로 돌아가므로 Connect 한 번이면 된다 — 실기기에서 0.5.4 → 0.5.5 덮어쓰기로 확인할 것.

## 이번 릴리스에 포함된 커밋 (v0.5.4..v0.5.5)

- fix(wallet): stop sending the MWA identity uri so Seed Vault stops hard-blocking signing
- feat(wallet): explain the wallet's "unrecognized site" notice before every signature
- feat(docs): serve the MWA identity domain seeker-btcfi.app from GitHub Pages (assetlinks.json, icons)
- chore(release): bump to v0.5.5 (versionCode 28)
