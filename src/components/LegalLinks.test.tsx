import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";
import { Linking } from "react-native";

import { PRIVACY_POLICY_URL, TERMS_OF_USE_URL } from "@/constants/app";

import { LegalLinks } from "./LegalLinks";

jest.mock("@/providers/ThemeProvider", () => ({
    useTheme: () => ({
        mode: "dark",
        palette: jest.requireActual("@/constants/theme").DARK_PALETTE,
        setMode: jest.fn(),
    }),
}));
jest.mock("react-i18next", () => ({
    useTranslation: () => ({ t: (key: string) => key }),
}));
jest.mock("@expo/vector-icons", () => ({ Ionicons: "Ionicons" }));
jest.mock("@/services/HapticsService", () => ({ hapticSelection: jest.fn() }));

// dApp Store 개발자 계약 2.1조: 앱 안에서 개인정보처리방침과 EULA 로 가는 링크가 있어야 한다.
describe("LegalLinks", () =>
{
    let openURL: jest.SpyInstance;

    beforeEach(() =>
    {
        openURL = jest.spyOn(Linking, "openURL");
    });

    afterEach(() =>
    {
        openURL.mockRestore();
    });

    it("opens the privacy policy", async () =>
    {
        openURL.mockResolvedValue(true);
        const { getByLabelText } = render(<LegalLinks onOpenFailed={jest.fn()} />);

        fireEvent.press(getByLabelText("settings.privacyPolicy"));

        await waitFor(() => expect(openURL).toHaveBeenCalledWith(PRIVACY_POLICY_URL));
    });

    it("opens the terms of use", async () =>
    {
        openURL.mockResolvedValue(true);
        const { getByLabelText } = render(<LegalLinks onOpenFailed={jest.fn()} />);

        fireEvent.press(getByLabelText("settings.termsOfUse"));

        await waitFor(() => expect(openURL).toHaveBeenCalledWith(TERMS_OF_USE_URL));
    });

    it("reports when no browser can open the page", async () =>
    {
        openURL.mockRejectedValue(new Error("No Activity found to handle Intent"));
        const onOpenFailed = jest.fn();
        const { getByLabelText } = render(<LegalLinks onOpenFailed={onOpenFailed} />);

        fireEvent.press(getByLabelText("settings.termsOfUse"));

        await waitFor(() => expect(onOpenFailed).toHaveBeenCalledTimes(1));
    });
});
