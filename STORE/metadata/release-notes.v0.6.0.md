# Release notes — v0.6.0 (versionCode 33)

dApp Store 제출 시 "release notes / What's new" 필드에 아래 영문 블록을 복사.
이번 릴리스도 **영어만** 작성한다 (스토어 리스팅 로케일 렌더링 여부가 아직 미검증).

스토어 배포본이 **v0.5.4(versionCode 27)** 이므로 이번 업데이트는 **0.5.4 → 0.6.0** 입니다.
⚠️ **v0.5.9(vc32)는 burned**: 포털 publish 중 publisher 지갑 잔액 부족으로 실패(2026-11-16) → 코드 동일하게 0.6.0/vc33 로 재버전.
⚠️ v0.5.5(vc28)·v0.5.6(vc29)은 포털 publish 실패로 burned, **v0.5.7(vc30)은 심사 거절**(2026-10-31, WAL-005
"Wallet identity needs attention — Application name displayed as: Unknown": uri 가 없으면 Seed Vault 가 앱 이름도 숨긴다).
⚠️ **v0.5.8(vc31)도 심사 거절**(2026-11-16, LEG-002 "Privacy policy needs attention", LEG-003 "Terms or EULA needs attention"):
서버 이전(10-31) 후 끝에 `/` 가 붙은 정책 URL(`/privacy-policy/`, 옛 github.io 주소가 리다이렉트되는 곳)이 404 였고, 문서 내용도 v0.1(스왑만) 기준이었다.
→ nginx 에서 `/` 형태도 서빙(2026-11-16), 두 문서를 현재 기능·권한 기준으로 개정. 앱에 설정 > 법적 고지(두 문서 링크, 개발자 계약 2.1조) 추가 + Lightning 환불 문구 수정, 그 외 코드는 0.5.8 과 동일.
**포털의 Privacy Policy / Terms URL 을 `https://dhryoo.cloud/privacy-policy`, `https://dhryoo.cloud/terms-of-use` 로 바꿀 것.**
patch 범프 사유: **심사 거절 대응** — MWA identity uri 를 새 도메인 `https://dhryoo.cloud` 로 되살림.
옛 도메인 `seeker-btcfi.app` 은 Seed Vault Wallet 이 어떤 트랜잭션이든 "Scam site detected" 로 강제 차단했고
(서명만 통과, 호스팅·앱 이름을 바꿔도 동일), Solana Mobile 스태프가 다른 전용 도메인을 권했다.
dhryoo.cloud 로는 실기기에서 이름·아이콘·도메인이 표시되고 "인식하지 못한 사이트" 경고 + 신뢰 스위치만 뜬 뒤
스왑이 완료됐다(2026-11-15). Solflare Whitelist 요청 Case SF-0676 진행 중 — 승인되면 경고도 사라질 수 있다.
새 권한·새 네이티브 모듈·새 네트워크 호스트 **없음**. 자금 경로 로직 변경 **없음**.

## English (en)

```
v0.6.0 — Signing works again with Seed Vault Wallet

• Fixed: after a recent Seed Vault Wallet update, every swap, lending and Lightning signature from this app was blocked with "Scam site detected". The app now identifies itself to your wallet as Solana cbBTC at dhryoo.cloud, with its icon, and signing works again.
• Your wallet may still say it doesn't recognize the site and show a switch to trust it. Each signing screen in the app explains when it is safe to turn it on: only for an action you started here, when the wallet shows dhryoo.cloud and the amounts match.
• After updating, tap Connect once — the app asks your wallet for a fresh connection.
• "Update" now opens this app's page in the dApp Store.
• Settings > Legal links to the updated Privacy Policy and Terms of Use.

Self-custody as always — keys stay in Seed Vault, no backend or trackers, no app fee.
```

## dApp Store 심사 노트 (reviewer notes / "Notes for review" 에 영문 입력)

```
REVIEWER NOTES — Solana cbBTC (com.seekerbtcfi.app), v0.6.0 (versionCode 33)

WHY THIS RELEASE
- v0.5.8 (versionCode 31) was rejected with LEG-002 / LEG-003. Our policy pages returned 404 at their trailing-slash URLs after a hosting move, and they described an older version of the app. Both are fixed: the Privacy Policy (https://dhryoo.cloud/privacy-policy) and Terms of Use (https://dhryoo.cloud/terms-of-use) now load at every URL form and cover the current features, permissions and third-party services. The app now also links both documents from Settings > Legal, as Developer Agreement 2.1 requires, and the Lightning notice no longer promises an automatic refund; otherwise the code is the same as v0.5.8.
- v0.5.7 (versionCode 30) was rejected with WAL-005 "Application name displayed as: Unknown": it sent identity { name } only, and Seed Vault does not show the name without a uri.
- v0.5.7 had dropped the uri because Seed Vault Wallet 1.19 hard-blocked every transaction ("Scam site detected", no override) from our previous identity domain https://seeker-btcfi.app, while message signing passed. Changing the hosting and the app name did not help. Solana Mobile staff on Discord (App Rejection Inquiry #347011039945) advised a different dedicated domain.
- v0.5.8 and later send identity { name: "Solana cbBTC", uri: "https://dhryoo.cloud", icon: "icon.png" }. dhryoo.cloud is our own domain and serves /.well-known/assetlinks.json for this package and release certificate (Google Digital Asset Links API: linked) and the icon.

WHAT YOU WILL SEE WHEN TESTING
- Seed Vault shows the app as "Solana cbBTC", dhryoo.cloud, with the icon.
- Seed Vault may still show its soft notice that it doesn't recognize the site, with an "I trust this site" switch; Approve is enabled once the switch is on. We have asked Solflare to review the domain (case SF-0676). Verified on a Seeker on 2026-11-15: a SOL -> cbBTC swap completed after turning the switch on.
- The app explains this in one line on every screen that opens the wallet, in the progress dialog, and in About > Troubleshooting.
- After installing over an earlier version the wallet shows as disconnected once: the stored session is keyed to the identity, so the app asks for a fresh Connect.

WHAT CHANGED SINCE THE LIVE BUILD (v0.5.4, versionCode 27)
- MWA identity: uri moved from seeker-btcfi.app to dhryoo.cloud; PNG icon. Sessions from earlier versions are dropped and the user connects once. No change to transaction construction or any money-path logic.
- UI: an informational hint before signing (4 languages), a troubleshooting entry, and the in-app update button opens the dApp Store listing (falls back to the GitHub release page if the store app is missing).
- NO new permissions, native modules, third-party SDKs or network hosts. No analytics, tracker, ad SDK or backend. Fully non-custodial.
```

## 빌드 전 필수 확인

- **publisher 지갑 SOL 잔액 ≥ 0.05 SOL.** Release NFT 민팅 rent 부족 시 publish 실패 + versionCode 소모 (v0.4.3, v0.5.0, v0.5.5).
- **publish 단계에서는 지갑 서명 요청이 뜰 때까지 화면을 지키고 바로 승인할 것** (v0.5.6 burned).
- **stale 번들 주의.** 빌드 전 `rm -rf android/app/build` 후 빌드. 설정 화면 버전이 0.6.0 인지 확인.
- **업데이트 후 첫 연결:** auth token 키를 `wallet:authToken:v3` 로 올려 v1(seeker-btcfi.app)·v2(name-only) 토큰은 복원하지 않는다 → Connect 한 번.
- **dhryoo.cloud 서버(공용 175.125.94.244, nginx `dhryoo-cloud.conf`)** 가 살아 있어야 지갑이 이름·아이콘을 검증한다. 인증서 만료 2027-02-13(certbot 자동갱신), 도메인 만료 2027-11-15(hosting.kr).

## 승인 후

- docs 사이트(seeker-btcfi.app, dhryoo.cloud 두 서버 미러)의 troubleshooting 페이지를 새 docs/troubleshooting.md 로 갱신 — push 로는 반영되지 않는다.
- `git push`, `gh release create v0.6.0` (`gh auth switch -u dhryoo`).

## 이번 릴리스에 포함된 커밋 (v0.5.7..v0.6.0)

- fix(wallet): send the dhryoo.cloud identity uri so the wallet shows the app name
- feat(update): open the dApp Store listing from the update dialog
- chore(release): bump to v0.5.8 (versionCode 31)
- docs(legal): update the privacy policy and terms of use for the current app
- chore(release): bump to v0.5.9 (versionCode 32) — vc31 rejected (LEG-002/LEG-003)
- chore(release): bump to v0.6.0 (versionCode 33) — vc32 burned at publish (insufficient SOL)
