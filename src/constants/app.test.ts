import { APP_IDENTITY } from "./app";

describe("APP_IDENTITY", () =>
{
    it("sends the app name the wallet shows on its approval screens", () =>
    {
        expect(APP_IDENTITY.name).toBe("Solana cbBTC");
    });

    // 심사(WAL-005)는 uri 가 없으면 지갑에 앱 이름이 "Unknown" 으로 보인다고 거절한다.
    // seeker-btcfi.app 은 Seed Vault 가 "스캠 사이트"로 강제 차단했고 dhryoo.cloud 는 통과했다(2026-11 실기기).
    // 차단되던 도메인으로 되돌리면 모든 서명이 다시 막히므로 테스트로 고정한다.
    it("sends the dhryoo.cloud uri the wallet shows and verifies", () =>
    {
        expect(APP_IDENTITY.uri).toBe("https://dhryoo.cloud");
    });

    // icon 은 uri 기준 상대 경로. ICO 는 지갑이 못 읽어 "?" 로 나왔다.
    it("sends a PNG icon relative to the uri", () =>
    {
        expect(APP_IDENTITY.icon).toBe("icon.png");
    });
});
