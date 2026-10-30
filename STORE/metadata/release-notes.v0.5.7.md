# Release notes — v0.5.7 (versionCode 30)

dApp Store 제출 시 "release notes / What's new" 필드에 아래 영문 블록을 복사.
이번 릴리스도 **영어만** 작성한다 (스토어 리스팅 로케일 렌더링 여부가 아직 미검증).

스토어 배포본이 **v0.5.4(versionCode 27)** 이므로 이번 업데이트는 **0.5.4 → 0.5.7** 입니다.
⚠️ **v0.5.5(vc28)은 burned**: 포털 publish 단계에서 publisher 지갑 SOL 부족으로 실패(2026-10-30) → 코드 동일하게 0.5.6/vc29 로 재버전 (v0.4.3→0.4.4, v0.5.0→0.5.1 과 같은 패턴).
⚠️ **v0.5.6(vc29)도 burned**: 포털 publish 중 지갑 서명 승인 시간을 놓쳐 실패(2026-10-30) → 코드 동일하게 0.5.7/vc30 로 재버전. **publish 단계에서는 지갑 서명 요청이 뜰 때까지 화면을 지키고 바로 승인할 것.**
patch 범프 사유: **긴급 수정** — Seed Vault Wallet 1.19(2026-10 업데이트)가 앱의 MWA identity 도메인
`seeker-btcfi.app` 을 "Scam site detected" 로 판정해 **모든 서명을 강제 차단**(넘어갈 방법 없음).
identity 에서 uri/icon 을 빼면 넘어갈 수 있는 "unrecognized site" 경고만 뜬다(실기기 비교 확인).
새 권한·새 네이티브 모듈·새 네트워크 호스트 **없음**. 자금 경로 로직 변경 **없음**.

## English (en)

```
v0.5.7 — Signing works again with Seed Vault Wallet

• Fixed: after a recent Seed Vault Wallet update, every swap, lending and Lightning signature from this app was blocked with "Scam site detected". The app now connects without a website address, so signing works again.
• Your wallet now says it doesn't recognize the site and shows a switch to trust it before each signature, because this is a phone app, not a website. Each signing screen in the app explains when it is safe to turn the switch on: only for an action you started here, after checking the amounts.
• After updating, tap Connect once — the app asks your wallet for a fresh connection.

Self-custody as always — keys stay in Seed Vault, no backend or trackers, no app fee.
```

## dApp Store 심사 노트 (reviewer notes / "Notes for review" 에 영문 입력)

```
REVIEWER NOTES — Solana cbBTC (com.seekerbtcfi.app), v0.5.7 (versionCode 30)

WHY THIS RELEASE
- Since Seed Vault Wallet 1.19, every signing request from v0.5.4 was hard-blocked with "Scam site detected" (no override). The block is tied to the MWA identity uri domain (https://seeker-btcfi.app, which we own and which serves a valid /.well-known/assetlinks.json for this package and release certificate). It is not in https://seeker-blocklist.solflare.com/.
- On-device comparison with release-signed builds: identity with the uri -> hard block; identity with only { name: "Solana cbBTC" } -> Seed Vault's soft "unrecognized site" warning with an "I trust this site" switch, and the transaction is approved normally after the user turns it on.
- v0.5.7 therefore sends identity { name } only. We are reporting the false positive to Solflare and will restore the uri once it is lifted.

WHAT YOU WILL SEE WHEN TESTING
- On each signature Seed Vault shows a notice that it doesn't recognize the site (Korean UI verified: "이 도메인은 Solflare가 인식하지 못한 사이트이며…"), a trust switch ("이 사이트를 신뢰합니다") and an empty App row; Approve stays disabled until the switch is on. Turn the switch on, check the amounts, then approve.
- The app explains this in one line on every screen that opens the wallet (swap confirm/retry, the four Earn forms, Lightning pay, refund and receive), in the progress dialog, and in About > Troubleshooting.
- After installing over v0.5.4 the wallet shows as disconnected once: the stored session was issued under the old identity, so the app asks for a fresh Connect.

WHAT CHANGED SINCE THE LIVE BUILD (v0.5.4, versionCode 27)
- MWA identity: uri and icon removed (name only). The stored wallet session is keyed to the identity, so sessions from v0.5.4 are dropped and the user connects once. No change to transaction construction or any money-path logic.
- UI: an informational hint before signing (4 languages) and a troubleshooting entry.
- NO new permissions, native modules, third-party SDKs or network hosts. No analytics, tracker, ad SDK or backend. Fully non-custodial.
```

## 빌드 전 필수 확인

- **publisher 지갑 SOL 잔액 ≥ 0.05 SOL.** Release NFT 민팅 rent 부족 시 publish 실패 + versionCode 소모 (v0.4.3, v0.5.0).
- **stale 번들 주의.** 빌드 전 `rm -rf android/app/build` 후 빌드. 설정 화면 버전이 0.5.7 인지 확인.
- **업데이트 후 첫 연결:** auth token 저장 키를 identity 세대별로 나눠(`wallet:authToken:v2`) 0.5.4 토큰은 복원하지 않는다 → 앱이 연결 전 상태로 시작, Connect 한 번. 옛 uri identity 기록으로 서명하다 차단이 이어지는 것을 막기 위함. 실기기에서 0.5.4(uri identity) → 0.5.5 덮어쓰기로 확인 완료(2026-10-30: 연결 해제 상태로 시작, Connect 후 스왑 완료). 0.5.6·0.5.7 은 코드 동일.

## 이번 릴리스에 포함된 커밋 (v0.5.4..v0.5.7)

- fix(wallet): stop sending the MWA identity uri so Seed Vault stops hard-blocking signing
- feat(wallet): explain the wallet's "unrecognized site" notice before every signature
- fix(wallet): drop sessions issued under the old identity, explain receive claims and refunds, keep the swap sheet scrollable
- feat(docs): serve the MWA identity domain seeker-btcfi.app from GitHub Pages (assetlinks.json, icons)
- chore(release): bump to v0.5.5 (versionCode 28)
- chore(release): bump to v0.5.6 (versionCode 29) — vc28 burned at publish
- docs(troubleshooting): name the first release without the identity uri
- chore(release): bump to v0.5.7 (versionCode 30) — vc29 burned at publish
