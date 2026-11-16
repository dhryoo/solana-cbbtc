import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, Text, View } from "react-native";

import { PRIVACY_POLICY_URL, TERMS_OF_USE_URL } from "@/constants/app";
import type { ThemePalette } from "@/constants/theme";
import { useThemedStyles } from "@/hooks/useThemedStyles";
import { useTheme } from "@/providers/ThemeProvider";
import { hapticSelection } from "@/services/HapticsService";

interface LegalLinksProps
{
    onOpenFailed: () => void;
}

const LINKS = [
    { labelKey: "settings.privacyPolicy", url: PRIVACY_POLICY_URL },
    { labelKey: "settings.termsOfUse", url: TERMS_OF_USE_URL },
] as const;

// 설정 > 법적 고지. dApp Store 개발자 계약 2.1조가 앱 안에서 쉽게 찾을 수 있는 개인정보처리방침·EULA
// 링크를 요구한다(v0.5.8 LEG-002/LEG-003 거절). 문서는 웹에만 두고 브라우저로 연다 — 앱과 웹 사본이
// 어긋나지 않도록.
export function LegalLinks({ onOpenFailed }: LegalLinksProps): React.JSX.Element
{
    const { t } = useTranslation();
    const { palette } = useTheme();
    const styles = useThemedStyles(makeStyles);

    const open = async (url: string): Promise<void> =>
    {
        void hapticSelection();
        try
        {
            await Linking.openURL(url);
        }
        catch
        {
            onOpenFailed();
        }
    };

    return (
        <View style={styles.list}>
            {LINKS.map(({ labelKey, url }) => (
                <Pressable
                    key={labelKey}
                    accessibilityRole="link"
                    accessibilityLabel={t(labelKey)}
                    onPress={() => { void open(url); }}
                    style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                >
                    <Text style={styles.label}>{t(labelKey)}</Text>
                    <Ionicons name="open-outline" size={18} color={palette.textMuted} />
                </Pressable>
            ))}
        </View>
    );
}

// SettingsScreen 의 aboutRow 와 같은 모양.
const makeStyles = (t: ThemePalette) => ({
    list: {
        gap: 12,
    },
    row: {
        flexDirection: "row" as const,
        justifyContent: "space-between" as const,
        alignItems: "center" as const,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: t.border,
        backgroundColor: t.surface,
    },
    rowPressed: {
        opacity: 0.7,
    },
    label: {
        fontSize: 15,
        color: t.text,
        fontWeight: "600" as const,
    },
});
