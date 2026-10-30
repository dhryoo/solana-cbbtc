import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import type { ThemePalette } from "@/constants/theme";
import { useThemedStyles } from "@/hooks/useThemedStyles";
import { useTheme } from "@/providers/ThemeProvider";

interface WalletTrustHintProps
{
    /** 한 번의 탭으로 지갑 서명이 여러 번 열리는 흐름(Lightning) — 복수 서명 문구. */
    multiple?: boolean;
}

// 지갑이 열리기 직전 마지막 탭 화면에 두는 한 줄 안내.
// WHY: APP_IDENTITY 에 uri 가 없어(v0.5.5) Seed Vault 가 서명마다 "인식하지 못한 사이트" 경고 +
// "이 사이트를 신뢰합니다" 스위치를 띄운다. 미리 설명하지 않으면 낯선 경고를 스캠 신호로 읽는다.
// 경고가 매번 뜨므로 안내도 매번 보인다(1회 dismiss 없음). 경고색이 아닌 중립 톤 — 예상된 안내라서.
export function WalletTrustHint({ multiple = false }: WalletTrustHintProps): React.JSX.Element
{
    const { t } = useTranslation();
    const { palette } = useTheme();
    const styles = useThemedStyles(makeStyles);
    return (
        <View style={styles.row}>
            <Ionicons name="information-circle-outline" size={16} color={palette.textMuted} />
            <Text style={styles.text} maxFontSizeMultiplier={1.4}>
                {t(multiple ? "common.walletTrust.hintMulti" : "common.walletTrust.hint")}
            </Text>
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
