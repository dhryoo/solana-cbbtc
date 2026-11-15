import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";
import { Linking } from "react-native";

import { DAPP_STORE_LISTING_URL } from "@/constants/app";
import type { UpdateCheckResult } from "@/hooks/useUpdateCheck";

import { UpdateDetailModal } from "./UpdateDetailModal";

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

const RELEASE_URL = "https://github.com/dhryoo/solana-cbbtc/releases/tag/v0.5.8";

const update: UpdateCheckResult = {
    currentVersion: "0.5.7",
    latest: { tag: "v0.5.8", name: "v0.5.8", body: "- fix", htmlUrl: RELEASE_URL, publishedAt: "2026-11-15T00:00:00Z" },
    shouldShow: true,
    ignoreLatest: jest.fn(),
};

describe("UpdateDetailModal", () =>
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

    it("opens the dApp Store listing for the update", async () =>
    {
        openURL.mockResolvedValue(true);
        const { getByLabelText } = render(<UpdateDetailModal visible onClose={jest.fn()} update={update} />);

        fireEvent.press(getByLabelText("update.openUpdate"));

        await waitFor(() => expect(openURL).toHaveBeenCalledWith(DAPP_STORE_LISTING_URL));
        expect(openURL).not.toHaveBeenCalledWith(RELEASE_URL);
    });

    // 딥링크는 dApp Store 앱이 있어야 열린다. 없는 기기에서는 버튼이 아무 일도 안 하면 안 된다.
    it("falls back to the GitHub release page when the store link can't open", async () =>
    {
        openURL.mockImplementation(async (url: string) =>
        {
            if (url === DAPP_STORE_LISTING_URL)
            {
                throw new Error("No Activity found to handle Intent");
            }
            return true;
        });
        const { getByLabelText } = render(<UpdateDetailModal visible onClose={jest.fn()} update={update} />);

        fireEvent.press(getByLabelText("update.openUpdate"));

        await waitFor(() => expect(openURL).toHaveBeenCalledWith(RELEASE_URL));
    });
});
