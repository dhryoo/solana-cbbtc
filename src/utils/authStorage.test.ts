import AsyncStorage from "@react-native-async-storage/async-storage";

import { clearAuthToken, loadAuthToken, saveAuthToken } from "./authStorage";

jest.mock("@react-native-async-storage/async-storage", () =>
    ({
        __esModule: true,
        default: {
            getItem: jest.fn(),
            setItem: jest.fn(),
            removeItem: jest.fn(),
        },
    }));

const mockAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>;

describe("authStorage", () =>
{
    beforeEach(() =>
    {
        mockAsyncStorage.getItem.mockReset();
        mockAsyncStorage.setItem.mockReset();
        mockAsyncStorage.removeItem.mockReset();
    });

    describe("saveAuthToken", () =>
    {
        it("writes token to AsyncStorage under the wallet key", async () =>
        {
            mockAsyncStorage.setItem.mockResolvedValue(undefined);

            await saveAuthToken("token-abc");

            expect(mockAsyncStorage.setItem).toHaveBeenCalledTimes(1);
            const [key, value] = mockAsyncStorage.setItem.mock.calls[0] ?? [];
            expect(key).toMatch(/wallet/i);
            expect(value).toBe("token-abc");
        });
    });

    describe("loadAuthToken", () =>
    {
        it("returns the stored token", async () =>
        {
            mockAsyncStorage.getItem.mockResolvedValue("token-abc");

            const token = await loadAuthToken();

            expect(token).toBe("token-abc");
        });

        it("returns null when storage is empty", async () =>
        {
            mockAsyncStorage.getItem.mockResolvedValue(null);

            const token = await loadAuthToken();

            expect(token).toBeNull();
        });

        it("returns null when AsyncStorage throws", async () =>
        {
            mockAsyncStorage.getItem.mockRejectedValue(new Error("storage corrupt"));

            const token = await loadAuthToken();

            expect(token).toBeNull();
        });
    });

    // v0.5.4 까지의 토큰은 uri 가 있는 identity 로 발급됐다. 지갑이 그 기록으로 서명을 판정하면
    // 0.5.5 에서도 "스캠 사이트" 차단이 이어지므로, 옛 토큰은 복원하지 않고 새 authorize 를 유도한다.
    describe("identity change migration", () =>
    {
        it("stores the token under a key separate from the pre-0.5.5 one", async () =>
        {
            mockAsyncStorage.setItem.mockResolvedValue(undefined);

            await saveAuthToken("token-abc");

            const [key] = mockAsyncStorage.setItem.mock.calls[0] ?? [];
            expect(key).not.toBe("wallet:authToken");
        });

        it("never restores a token saved under the pre-0.5.5 key", async () =>
        {
            mockAsyncStorage.getItem.mockImplementation(async (key: string) =>
                key === "wallet:authToken" ? "old-identity-token" : null);

            const token = await loadAuthToken();

            expect(token).toBeNull();
        });

        it("removes the pre-0.5.5 token so it is not left behind", async () =>
        {
            mockAsyncStorage.getItem.mockResolvedValue(null);
            mockAsyncStorage.removeItem.mockResolvedValue(undefined);

            await loadAuthToken();

            expect(mockAsyncStorage.removeItem).toHaveBeenCalledWith("wallet:authToken");
        });

        // v0.5.5~0.5.7 토큰은 name-only identity 로 발급됐다. 0.5.8 에서 uri 를 되살리면서 세대를 올린다.
        it("never restores a token saved under the name-only (0.5.5-0.5.7) key", async () =>
        {
            mockAsyncStorage.getItem.mockImplementation(async (key: string) =>
                key === "wallet:authToken:v2" ? "name-only-token" : null);

            const token = await loadAuthToken();

            expect(token).toBeNull();
        });

        it("removes the name-only token so it is not left behind", async () =>
        {
            mockAsyncStorage.getItem.mockResolvedValue(null);
            mockAsyncStorage.removeItem.mockResolvedValue(undefined);

            await loadAuthToken();

            expect(mockAsyncStorage.removeItem).toHaveBeenCalledWith("wallet:authToken:v2");
        });

        it("still returns the stored token when removing the old key fails", async () =>
        {
            mockAsyncStorage.getItem.mockResolvedValue("token-abc");
            mockAsyncStorage.removeItem.mockRejectedValue(new Error("storage busy"));

            const token = await loadAuthToken();

            expect(token).toBe("token-abc");
        });
    });

    describe("clearAuthToken", () =>
    {
        it("removes the stored token", async () =>
        {
            mockAsyncStorage.removeItem.mockResolvedValue(undefined);

            await clearAuthToken();

            expect(mockAsyncStorage.removeItem).toHaveBeenCalledTimes(1);
        });
    });
});
