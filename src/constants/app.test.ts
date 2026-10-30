import { APP_IDENTITY } from "./app";

describe("APP_IDENTITY", () =>
{
    it("sends the app name the wallet shows on its approval screens", () =>
    {
        expect(APP_IDENTITY.name).toBe("Solana cbBTC");
    });

    // Seed Vault Wallet 1.19 은 identity uri 도메인(seeker-btcfi.app)을 "스캠 사이트"로 강제 차단한다
    // (2026-10 실기기 확인). uri 를 빼면 넘어갈 수 있는 "인식하지 못한 사이트" 경고만 뜬다.
    // 지갑 판정이 풀리기 전에 uri 를 되살리면 모든 서명이 다시 막히므로 테스트로 고정한다.
    it("does not send a uri, so the wallet does not hard-block signing", () =>
    {
        expect(APP_IDENTITY).not.toHaveProperty("uri");
    });

    // icon 은 uri 기준 상대 경로라 uri 없이는 해석될 수 없다.
    it("does not send an icon without a uri to resolve it against", () =>
    {
        expect(APP_IDENTITY).not.toHaveProperty("icon");
    });
});
