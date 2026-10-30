import { render } from "@testing-library/react-native";
import React from "react";

import { TxProgressModal } from "./TxProgressModal";
import { WalletTrustHint } from "./WalletTrustHint";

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

describe("WalletTrustHint", () =>
{
    it("explains the wallet's unrecognized-site notice for a single signature", () =>
    {
        const { getByText } = render(<WalletTrustHint />);
        expect(getByText("common.walletTrust.hint")).toBeTruthy();
    });

    it("uses the several-signatures copy when the flow signs more than once", () =>
    {
        const { getByText, queryByText } = render(<WalletTrustHint kind="multiple" />);
        expect(getByText("common.walletTrust.hintMulti")).toBeTruthy();
        expect(queryByText("common.walletTrust.hint")).toBeNull();
    });

    // 받기 claim 은 상대가 지불하면 탭 없이 지갑이 열린다 — "방금 시작한 거래만" 문구와 충돌하지 않게 전용 문구.
    it("tells a receiver the wallet opens by itself when the payer pays", () =>
    {
        const { getByText } = render(<WalletTrustHint kind="receive" />);
        expect(getByText("common.walletTrust.hintReceive")).toBeTruthy();
    });
});

describe("TxProgressModal hint", () =>
{
    const running = { step: "signing" as const, state: "running" as const };

    it("shows the caption while the wallet may be open", () =>
    {
        const { getByText } = render(
            <TxProgressModal progress={running} title="t" onCancel={jest.fn()} cancelLabel="c" hint="caption" />,
        );
        expect(getByText("caption")).toBeTruthy();
    });

    it("shows the caption next to the status text of multi-phase flows too", () =>
    {
        const { getByText } = render(
            <TxProgressModal progress={running} statusText="s" title="t" onCancel={jest.fn()} cancelLabel="c" hint="caption" />,
        );
        expect(getByText("s")).toBeTruthy();
        expect(getByText("caption")).toBeTruthy();
    });

    it("renders no caption when none is given", () =>
    {
        const { queryByText } = render(
            <TxProgressModal progress={running} title="t" onCancel={jest.fn()} cancelLabel="c" />,
        );
        expect(queryByText("caption")).toBeNull();
    });
});
