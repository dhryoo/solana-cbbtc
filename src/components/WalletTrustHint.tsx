import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import type { ThemePalette } from "@/constants/theme";
import { useThemedStyles } from "@/hooks/useThemedStyles";
import { useTheme } from "@/providers/ThemeProvider";

// single = 탭 한 번에 서명 한 번. multiple = 탭 한 번에 지갑이 여러 번 열림(Lightning 결제·환불).
// receive = 상대가 지불하면 탭 없이 지갑이 열림(Lightning 받기 claim).
export type WalletTrustHintKind = "single" | "multiple" | "receive";

const HINT_KEYS: Record<WalletTrustHintKind, string> = {
    single: "common.walletTrust.hint",
    multiple: "common.walletTrust.hintMulti",
    receive: "common.walletTrust.hintReceive",
};

interface WalletTrustHintProps
{
    kind?: WalletTrustHintKind;
}

// 지갑이 열리기 직전 마지막 탭 화면에 두는 한 줄 안내.
// WHY: Seed Vault 가 서명마다 "인식하지 못한 사이트" 경고 + "이 사이트를 신뢰합니다" 스위치를 띄운다
// (uri 가 없던 v0.5.5~0.5.7, Solflare 가 아직 확인하지 않은 dhryoo.cloud 인 v0.5.8 모두).
// 미리 설명하지 않으면 낯선 경고를 스캠 신호로 읽는다. 도메인을 적어 다른 사이트의 요청과 구분하게 한다.
// 경고가 매번 뜨므로 안내도 매번 보인다(1회 dismiss 없음). 경고색이 아닌 중립 톤 — 예상된 안내라서.
export function WalletTrustHint({ kind = "single" }: WalletTrustHintProps): React.JSX.Element
{
    const { t } = useTranslation();
    const { palette } = useTheme();
    const styles = useThemedStyles(makeStyles);
    return (
        <View style={styles.row}>
            <Ionicons name="information-circle-outline" size={16} color={palette.textMuted} importantForAccessibility="no" />
            <Text style={styles.text} maxFontSizeMultiplier={1.4}>{t(HINT_KEYS[kind])}</Text>
        </View>
    );
}

const makeStyles = (t: ThemePalette) => ({
    row: {
        flexDirection: "row" as const,
        alignItems: "flex-start" as const,
        gap: 6,
        marginTop: 4,
    },
    text: {
        flex: 1,
        fontSize: 12,
        lineHeight: 17,
        color: t.textMuted,
    },
});
