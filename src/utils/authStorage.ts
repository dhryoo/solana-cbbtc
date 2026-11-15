import AsyncStorage from "@react-native-async-storage/async-storage";

// 키에 identity 세대를 붙인다: 토큰은 발급 당시 identity 에 묶이므로, APP_IDENTITY 를 바꾸면
// 옛 토큰을 복원하지 말고 새 authorize 를 받아야 한다.
// v1 = uri seeker-btcfi.app (~v0.5.4, Seed Vault 가 "스캠 사이트"로 차단), v2 = name-only (v0.5.5~0.5.7),
// v3 = uri dhryoo.cloud (v0.5.8). identity 를 또 바꾸면 세대를 올릴 것.
const AUTH_TOKEN_KEY = "wallet:authToken:v3";
const LEGACY_AUTH_TOKEN_KEYS = ["wallet:authToken", "wallet:authToken:v2"];

export async function saveAuthToken(token: string): Promise<void>
{
    await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
}

export async function loadAuthToken(): Promise<string | null>
{
    // 옛 세대 토큰 정리는 best-effort — 실패해도 현재 토큰 복원은 막지 않는다.
    for (const key of LEGACY_AUTH_TOKEN_KEYS)
    {
        try
        {
            await AsyncStorage.removeItem(key);
        }
        catch
        {
            // 다음 실행에서 다시 시도된다.
        }
    }
    try
    {
        return await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    }
    catch
    {
        // Storage 손상 시 토큰 없는 것으로 간주하고 신규 연결 유도
        return null;
    }
}

export async function clearAuthToken(): Promise<void>
{
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
}
