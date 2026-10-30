import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import type { PublicKey } from "@solana/web3.js";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
    Keyboard,
    Linking,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";

import { BorrowConsentModal } from "@/components/BorrowConsentModal";
import { InfoDot } from "@/components/InfoDot";
import { TxProgressModal } from "@/components/TxProgressModal";
import { WalletTrustHint } from "@/components/WalletTrustHint";
import { TxProgress } from "@/components/TxProgress";
import { useCancellableSign } from "@/hooks/useCancellableSign";
import { LendingGuideScreen } from "@/screens/LendingGuideScreen";
import { MIN_CBBTC_SUPPLY_BASE } from "@/constants/lending";
import { CBBTC, SOL, USDC } from "@/constants/tokens";
import { BRAND_PURPLE, type ThemePalette } from "@/constants/theme";
import { useThemedStyles } from "@/hooks/useThemedStyles";
import { useKaminoMarket } from "@/hooks/useKaminoMarket";
import { useKaminoPosition } from "@/hooks/useKaminoPosition";
import { useBorrowLending } from "@/hooks/useBorrowLending";
import { useRepayLending } from "@/hooks/useRepayLending";
import { useSupplyLending } from "@/hooks/useSupplyLending";
import { useWithdrawLending } from "@/hooks/useWithdrawLending";
import { useTokenBalance } from "@/hooks/useTokenBalance";
import { useWallet } from "@/hooks/useWallet";
import { useNetworkStatus } from "@/providers/NetworkProvider";
import { useTheme } from "@/providers/ThemeProvider";
import { useToast } from "@/providers/ToastProvider";
import { loadBorrowConsent, saveBorrowConsent } from "@/utils/borrowConsent";
import { pickEarnNoticeHintKey } from "@/utils/earnNoticeHint";
import { FIRST_SUPPLY_GAS_THRESHOLD_LAMPORTS, isSolGasLow, LOW_SOL_GAS_THRESHOLD_LAMPORTS } from "@/utils/gasCheck";
import { isAuthFailure, isInsufficientFunds, isInsufficientLamports, isUserRejection } from "@/utils/lendingErrors";
import { markAuthFailureNow } from "@/utils/walletAuthAge";

import { WalletReconnectBanner } from "@/components/WalletReconnectBanner";
import { baseToDecimalString, formatTokenAmount, parseTokenAmount } from "@/utils/format";
import type { RiskZone } from "@/utils/lendingMath";
import type { ProgressState, TxStep } from "@/utils/txProgress";

function formatPct(x: number): string
{
    const pct = x * 100;
    if (pct > 0 && pct < 0.01)
    {
        return "<0.01%";
    }
    return `${pct.toFixed(2)}%`;
}

function formatUsd(x: number): string
{
    return `$${x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function EarnScreen(): React.JSX.Element
{
    const { t } = useTranslation();
    const { account } = useWallet();
    const styles = useThemedStyles(makeStyles);
    const { palette } = useTheme();
    const queryClient = useQueryClient();
    const [refreshing, setRefreshing] = useState(false);
    const [keyboardHeight, setKeyboardHeight] = useState(0);
    const [mode, setMode] = useState<LendingMode>("supply");
    const [guideOpen, setGuideOpen] = useState(false);
    const scrollRef = useRef<ScrollView>(null);

    // 키보드 높이만큼 하단 여백을 줘서 스크롤 여유 확보 (입력란을 키보드 위로 올릴 수 있게).
    useEffect(() =>
    {
        const show = Keyboard.addListener("keyboardDidShow", (e) =>
        {
            setKeyboardHeight(e.endCoordinates.height);
            // 여백이 적용된 다음 프레임에 입력란을 키보드 위로 스크롤.
            setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
        });
        const hide = Keyboard.addListener("keyboardDidHide", () => setKeyboardHeight(0));
        return () =>
        {
            show.remove();
            hide.remove();
        };
    }, []);

    const owner = account?.publicKey ?? null;
    const market = useKaminoMarket();
    const position = useKaminoPosition(owner);

    const onRefresh = useCallback(async (): Promise<void> =>
    {
        setRefreshing(true);
        try
        {
            await queryClient.invalidateQueries({ queryKey: ["kamino"] });
        }
        finally
        {
            setRefreshing(false);
        }
    }, [queryClient]);

    return (
        <>
        <ScrollView
            ref={scrollRef}
            contentContainerStyle={[styles.scroll, { paddingBottom: 48 + keyboardHeight }]}
            keyboardShouldPersistTaps="handled"
            refreshControl={(
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor={BRAND_PURPLE}
                    colors={[BRAND_PURPLE]}
                    progressBackgroundColor={palette.surface}
                />
            )}
        >
            <View style={styles.header}>
                <Text style={styles.title} maxFontSizeMultiplier={1.4}>{t("earn.title")}</Text>
                <Text style={styles.subtitle}>{t("earn.subtitle")}</Text>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t("lendingGuide.title")}
                    onPress={() => setGuideOpen(true)}
                    style={({ pressed }) => [styles.helpBtn, pressed && { opacity: 0.6 }]}
                >
                    <Ionicons name="help-circle-outline" size={26} color={palette.textMuted} />
                </Pressable>
            </View>

            <WalletReconnectBanner />

            {/* 마켓 정보 */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>{t("earn.market.heading")}</Text>
                {market.isLoading
                    ? <ActivityIndicator color={palette.text} />
                    : market.isError
                        ? <Text style={styles.error}>{t("earn.loadError")}</Text>
                        : market.data
                            ? (
                                <View style={styles.rows}>
                                    <Row label={t("earn.market.supplyApy")} value={formatPct(market.data.cbbtcSupplyApr)} styles={styles} />
                                    <Row label={t("earn.market.borrowApr")} value={formatPct(market.data.usdcBorrowApr)} styles={styles} />
                                    <Row label={t("earn.market.utilization")} value={formatPct(market.data.cbbtcUtilization)} styles={styles} hint={t("earn.market.utilizationHint")} hintLabel={t("earn.market.utilization")} />
                                    <Row label={t("earn.market.price")} value={formatUsd(market.data.cbbtcPriceUsd)} styles={styles} />
                                </View>
                            )
                            : null}
            </View>

            {/* 내 포지션 */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>{t("earn.position.heading")}</Text>
                {!owner
                    ? <Text style={styles.muted}>{t("earn.position.connectWallet")}</Text>
                    : position.isLoading
                        ? <ActivityIndicator color={palette.text} />
                        : position.isError
                            ? <Text style={styles.error}>{t("earn.loadError")}</Text>
                            : position.data && position.data.hasPosition
                                ? <PositionDetail data={position.data} styles={styles} palette={palette} t={t} />
                                : <Text style={styles.muted}>{t("earn.position.none")}</Text>}
            </View>

            {/* 공급/인출 (세그먼트 토글로 전환) */}
            {owner
                ? (
                    <>
                        <ActionToggle mode={mode} onChange={setMode} styles={styles} t={t} />
                        {(() =>
                        {
                            const onFocusInput = (): void => { setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120); };
                            const hasSupplied = (position.data?.suppliedUsd ?? 0) > 0;
                            const hasDebt = (position.data?.borrowedUsd ?? 0) > 0;
                            const empty = (msg: string): React.JSX.Element => (
                                <View style={styles.card}><Text style={styles.muted}>{msg}</Text></View>
                            );
                            if (mode === "supply")
                            {
                                return (
                                    <SupplyForm
                                        owner={owner}
                                        styles={styles}
                                        palette={palette}
                                        t={t}
                                        cbbtcPriceUsd={market.data?.cbbtcPriceUsd}
                                        currentSuppliedUsd={position.data?.suppliedUsd}
                                        firstTimeSupply={position.data?.hasPosition === false}
                                        onFocusInput={onFocusInput}
                                    />
                                );
                            }
                            if (mode === "withdraw")
                            {
                                return hasSupplied
                                    ? (
                                        <WithdrawForm
                                            owner={owner}
                                            suppliedCbbtc={position.data?.suppliedCbbtc ?? 0}
                                            maxWithdrawableCbbtc={position.data?.maxWithdrawableCbbtc ?? 0}
                                            hasDebt={(position.data?.borrowedUsd ?? 0) > 0}
                                            cbbtcPriceUsd={market.data?.cbbtcPriceUsd}
                                            styles={styles}
                                            palette={palette}
                                            t={t}
                                            onFocusInput={onFocusInput}
                                        />
                                    )
                                    : empty(t("earn.withdraw.noPosition"));
                            }
                            if (mode === "borrow")
                            {
                                return hasSupplied
                                    ? <BorrowForm owner={owner} maxBorrowableUsd={position.data?.maxBorrowableUsd ?? 0} styles={styles} palette={palette} t={t} onFocusInput={onFocusInput} />
                                    : empty(t("earn.borrow.noCollateral"));
                            }
                            return hasDebt
                                ? (
                                    <RepayForm
                                        owner={owner}
                                        borrowedUsd={position.data?.borrowedUsd ?? 0}
                                        styles={styles}
                                        palette={palette}
                                        t={t}
                                        onFocusInput={onFocusInput}
                                    />
                                )
                                : empty(t("earn.repay.noDebt"));
                        })()}
                    </>
                )
                : null}

            <Text style={styles.disclaimer}>{t("earn.disclaimer")}</Text>
        </ScrollView>
        <LendingGuideScreen visible={guideOpen} onClose={() => setGuideOpen(false)} />
        </>
    );
}

type LendingMode = "supply" | "withdraw" | "borrow" | "repay";

interface ActionToggleProps
{
    mode: LendingMode;
    onChange: (m: LendingMode) => void;
    styles: ReturnType<typeof makeStyles>;
    t: ReturnType<typeof useTranslation>["t"];
}

function ActionToggle({ mode, onChange, styles, t }: ActionToggleProps): React.JSX.Element
{
    return (
        <View style={styles.toggle}>
            {(["supply", "withdraw", "borrow", "repay"] as const).map((m) => (
                <Pressable
                    key={m}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: mode === m }}
                    onPress={() => onChange(m)}
                    style={[styles.toggleItem, mode === m && styles.toggleItemActive]}
                >
                    <Text style={[styles.toggleText, mode === m && styles.toggleTextActive]}>
                        {t(`earn.actions.${m}`)}
                    </Text>
                </Pressable>
            ))}
        </View>
    );
}

interface LowSolGasWarnProps
{
    show: boolean;
    uiAmount: number | undefined;
    styles: ReturnType<typeof makeStyles>;
    palette: ThemePalette;
    t: ReturnType<typeof useTranslation>["t"];
}

// 가스로 쓸 SOL 이 부족할 수 있을 때의 사전 경고(비차단). 모든 Earn 액션 폼이 제출 버튼 위에 노출.
// 실제 차단은 서명 전 시뮬레이션이 담당하고, 이건 원인을 미리 알려 주는 안내.
// show 는 호출 폼이 작업별 임계치로 계산해 넘긴다(첫 공급은 더 높은 floor). 사후 notice 와
// 같은 원인을 두 번 보여주지 않도록 폼에서 !notice 로 게이트한다.
function LowSolGasWarn({ show, uiAmount, styles, palette, t }: LowSolGasWarnProps): React.JSX.Element | null
{
    if (!show)
    {
        return null;
    }
    const message = t("errors.lowSolGas", { amount: (uiAmount ?? 0).toFixed(4) });
    return (
        // 동적으로 등장하므로 TalkBack 이 한 노드로 즉시 읽도록 alert + 단일 라벨 (OfflineBanner 관례).
        <View style={styles.gasWarnBox} accessible accessibilityRole="alert" accessibilityLabel={message}>
            <Ionicons name="alert-circle-outline" size={16} color={palette.warn} importantForAccessibility="no" />
            <Text style={styles.gasWarnText}>{message}</Text>
        </View>
    );
}

interface SupplyFormProps
{
    owner: PublicKey;
    styles: ReturnType<typeof makeStyles>;
    palette: ThemePalette;
    t: ReturnType<typeof useTranslation>["t"];
    cbbtcPriceUsd: number | undefined;
    currentSuppliedUsd: number | undefined;
    // obligation 미존재(첫 공급) — 계정 생성 rent 로 SOL 이 훨씬 많이 들어 더 높은 가스 floor 적용.
    firstTimeSupply: boolean;
    onFocusInput: () => void;
}

interface SupplyResultView
{
    amountBase: bigint;
    signature: string;
}

function SupplyForm({ owner, styles, palette, t, cbbtcPriceUsd, currentSuppliedUsd, firstTimeSupply, onFocusInput }: SupplyFormProps): React.JSX.Element
{
    const { isOnline } = useNetworkStatus();
    const { showToast } = useToast();
    const supply = useSupplyLending();
    const sign = useCancellableSign();
    const balance = useTokenBalance(CBBTC, owner);
    const solBalance = useTokenBalance(SOL, owner);
    // 첫 공급은 obligation/metadata/farm 계정 생성으로 SOL rent 가 훨씬 크다 → 더 높은 floor.
    const gasThreshold = firstTimeSupply ? FIRST_SUPPLY_GAS_THRESHOLD_LAMPORTS : LOW_SOL_GAS_THRESHOLD_LAMPORTS;
    const solGasLow = isSolGasLow(solBalance.data?.amount, gasThreshold);
    const [amount, setAmount] = useState("");
    const [lastError, setLastError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [progress, setProgress] = useState<{ step: TxStep; state: ProgressState } | null>(null);
    const [result, setResult] = useState<SupplyResultView | null>(null);

    const availableBase = balance.data?.amount ?? 0n;
    const amountBase = parseTokenAmount(amount, CBBTC.decimals);
    const exceedsBalance = amountBase !== null && amountBase > availableBase;
    const belowMin = amountBase !== null && amountBase > 0n && amountBase < MIN_CBBTC_SUPPLY_BASE;
    const minLabel = baseToDecimalString(MIN_CBBTC_SUPPLY_BASE, CBBTC.decimals);
    const canSubmit = isOnline
        && !supply.isPending
        && amountBase !== null
        && amountBase >= MIN_CBBTC_SUPPLY_BASE
        && !exceedsBalance;

    const onSubmit = (): void =>
    {
        if (!canSubmit || amountBase === null)
        {
            return;
        }
        const submitted = amountBase;
        setLastError(null);
        setNotice(null);
        setResult(null);
        Keyboard.dismiss();
        setProgress({ step: "preparing", state: "running" });
        const token = sign.begin();
        supply.mutate(
            {
                amountBase,
                onStep: (step) => { if (sign.isCurrent(token)) setProgress({ step, state: "running" }); },
            },
            {
                onSuccess: (res) =>
                {
                    if (!sign.isCurrent(token)) return;
                    // stepper 는 감추고 결과 카드로 전환.
                    setProgress(null);
                    setResult({ amountBase: submitted, signature: res.signature });
                    setAmount("");
                },
                onError: (err) =>
                {
                    if (!sign.isCurrent(token)) return;
                    setProgress((prev) => (prev ? { ...prev, state: "error" } : null));
                    const cancelled = isUserRejection(err.message);
                    const authFailed = isAuthFailure(err.message);
                    if (authFailed)
                    {
                        // 한 번이라도 인증 실패가 나면 그 시점부터 stale 로 마킹 — 다음 진입 즉시 배너 노출.
                        void markAuthFailureNow();
                    }
                    const noticeKey = pickEarnNoticeHintKey({ message: err.message, authFailed, solGasLow, cancelled });
                    const noticeMsg = noticeKey ? t(noticeKey) : null;
                    setNotice(noticeMsg);
                    setLastError(noticeMsg || cancelled ? null : err.message);
                    showToast(cancelled ? t("errors.userCancelled") : t("earn.supply.errorPrefix"), { variant: cancelled ? "info" : "error", durationMs: 5000 });
                },
            },
        );
    };

    const dismissResult = (): void =>
    {
        setResult(null);
        setProgress(null);
    };

    // 멈춘 서명을 사용자가 폐기 (뒤늦은 settle 은 token 가드로 무시됨).
    // reset() 없으면 mutation 이 영원히 pending → 제출 버튼이 계속 disabled 로 잠긴다.
    const onCancelSign = (): void =>
    {
        sign.cancel();
        supply.reset();
        setProgress(null);
        setNotice(t("common.signCancelled"));
        setLastError(null);
    };

    // 성공 후: 입력 폼/stepper 대신 결과 카드 표시.
    if (result)
    {
        const deltaUsd = cbbtcPriceUsd !== undefined
            ? (Number(result.amountBase) / 10 ** CBBTC.decimals) * cbbtcPriceUsd
            : null;
        const deltaText = `+${baseToDecimalString(result.amountBase, CBBTC.decimals)} cbBTC${deltaUsd !== null ? `  (≈ ${formatUsd(deltaUsd)})` : ""}`;
        return (
            <LendingResultCard
                title={t("earn.supply.completed")}
                deltaText={deltaText}
                subline={currentSuppliedUsd !== undefined ? `${t("earn.supply.newSupplied")} ${formatUsd(currentSuppliedUsd)}` : undefined}
                signature={result.signature}
                onDone={dismissResult}
                styles={styles}
                palette={palette}
                t={t}
            />
        );
    }

    return (
        <View style={styles.card}>
            <View style={styles.supplyHeaderRow}>
                <Text style={styles.cardTitle}>{t("earn.supply.heading")}</Text>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t("common.max")}
                    onPress={() => setAmount(baseToDecimalString(availableBase, CBBTC.decimals))}
                    disabled={availableBase <= 0n || supply.isPending}
                    style={({ pressed }) => [styles.maxBtn, pressed && { opacity: 0.6 }]}
                >
                    <Text style={styles.maxBtnText}>{t("common.max")}</Text>
                </Pressable>
            </View>
            <Text style={styles.supplyHelper}>{t("earn.supply.helper")}</Text>
            <Text style={styles.balanceLine}>
                {t("earn.supply.available", { amount: formatTokenAmount(balance.data?.uiAmount ?? 0, CBBTC.decimals) })}
                {"  ·  "}
                {t("earn.supply.minimum", { amount: minLabel })}
            </Text>
            <TextInput
                style={[styles.input, (exceedsBalance || belowMin) && styles.inputError]}
                value={amount}
                onChangeText={setAmount}
                onFocus={onFocusInput}
                keyboardType="decimal-pad"
                placeholder={t("earn.supply.placeholder")}
                placeholderTextColor={palette.textDim}
                editable={!supply.isPending}
                maxLength={20}
                accessibilityLabel={t("earn.supply.heading")}
            />
            {exceedsBalance
                ? <Text style={styles.exceedHint}>{t("earn.supply.exceeds")}</Text>
                : belowMin
                    ? <Text style={styles.exceedHint}>{t("earn.supply.belowMin", { amount: minLabel })}</Text>
                    : null}
            <LowSolGasWarn show={solGasLow && !notice} uiAmount={solBalance.data?.uiAmount} styles={styles} palette={palette} t={t} />
            <WalletTrustHint />
            <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !canSubmit, busy: supply.isPending }}
                disabled={!canSubmit}
                onPress={() => onSubmit()}
                style={[styles.button, !canSubmit && styles.buttonDisabled]}
            >
                {supply.isPending
                    ? <ActivityIndicator color={palette.textInverse} />
                    : <Text style={styles.buttonText}>{t("earn.supply.button")}</Text>}
            </Pressable>

            <TxProgressModal progress={progress} title={t("txProgress.processing")} onCancel={onCancelSign} cancelLabel={t("common.cancel_pending")} hint={t("common.walletTrust.caption")} />

            {notice
                ? (
                    <View style={styles.infoBox}>
                        <Ionicons name="information-circle-outline" size={18} color={palette.textMuted} />
                        <Text style={styles.infoText}>{notice}</Text>
                    </View>
                )
                : lastError
                    ? (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorTitle}>{t("earn.supply.errorPrefix")} · {t("earn.supply.copyHint")}</Text>
                            <Text style={styles.errorDetail} selectable>{lastError}</Text>
                        </View>
                    )
                    : null}
        </View>
    );
}

interface LendingResultCardProps
{
    title: string;       // 예: "공급 완료"
    deltaText: string;   // 예: "+0.00001 cbBTC  (≈ $0.77)"
    subline?: string;    // 부가 설명 (선택)
    signature: string;
    onDone: () => void;
    styles: ReturnType<typeof makeStyles>;
    palette: ThemePalette;
    t: ReturnType<typeof useTranslation>["t"];
}

// 공용 결과 카드 (공급/인출/차입/상환). 완료 스텝퍼(flat) + 구분선 + 결과 + 세로 분리 액션.
function LendingResultCard(
    { title, deltaText, subline, signature, onDone, styles, palette, t }: LendingResultCardProps,
): React.JSX.Element
{
    return (
        <View style={styles.card}>
            <TxProgress current="done" state="success" flat />
            <View style={styles.resultDivider} />
            <View style={styles.successHead}>
                <Ionicons name="checkmark-circle" size={24} color={palette.success} />
                <Text style={styles.successTitle}>{title}</Text>
            </View>
            <Text style={styles.successDelta}>{deltaText}</Text>
            {subline ? <Text style={styles.resultSubline}>{subline}</Text> : null}

            <Pressable
                accessibilityRole="link"
                onPress={() => void Linking.openURL(`https://solscan.io/tx/${signature}`)}
                style={({ pressed }) => [styles.explorerBtn, pressed && { opacity: 0.6 }]}
            >
                <Ionicons name="open-outline" size={16} color={palette.primary} />
                <Text style={styles.explorerBtnText}>{t("earn.supply.viewExplorer")}</Text>
            </Pressable>
            <Pressable
                accessibilityRole="button"
                onPress={onDone}
                style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
            >
                <Text style={styles.buttonText}>{t("earn.supply.confirm")}</Text>
            </Pressable>
        </View>
    );
}

interface WithdrawFormProps
{
    owner: PublicKey;
    suppliedCbbtc: number;
    maxWithdrawableCbbtc: number;   // 대출 유지하며 안전 인출 가능한 cbBTC 수량
    hasDebt: boolean;
    cbbtcPriceUsd: number | undefined;
    styles: ReturnType<typeof makeStyles>;
    palette: ThemePalette;
    t: ReturnType<typeof useTranslation>["t"];
    onFocusInput: () => void;
}

function WithdrawForm({ owner, suppliedCbbtc, maxWithdrawableCbbtc, hasDebt, cbbtcPriceUsd, styles, palette, t, onFocusInput }: WithdrawFormProps): React.JSX.Element
{
    const { isOnline } = useNetworkStatus();
    const { showToast } = useToast();
    const withdraw = useWithdrawLending();
    const sign = useCancellableSign();
    const solBalance = useTokenBalance(SOL, owner);
    const solGasLow = isSolGasLow(solBalance.data?.amount);
    const [amount, setAmount] = useState("");
    const [withdrawAll, setWithdrawAll] = useState(false);
    const [progress, setProgress] = useState<{ step: TxStep; state: ProgressState } | null>(null);
    const [result, setResult] = useState<SupplyResultView | null>(null);
    const [lastError, setLastError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    // 예치 cbBTC 수량은 position 에서 직접(cToken×환율) 받는다 — USD÷가격 파생은 마켓 쿼리 실패 시
    // 0 이 돼 인출을 막고, 과대평가되면 초과 입력이 조용히 전액 인출로 클램프됐다(R11).
    const suppliedBase = BigInt(Math.round(suppliedCbbtc * 10 ** CBBTC.decimals));
    // 대출이 열려 있으면 담보를 청산 위험까지 빼지 못하도록 안전 인출 상한을 씌운다(전량 이하). 없으면 전량.
    // 이게 없으면 전량 인출이 Kamino 의 max_withdraw_value 를 넘어 6011 WithdrawTooLarge 로 실패한다.
    const maxWithdrawBase = BigInt(Math.floor(maxWithdrawableCbbtc * 10 ** CBBTC.decimals));
    const withdrawCapBase = maxWithdrawBase < suppliedBase ? maxWithdrawBase : suppliedBase;
    const cappedByDebt = hasDebt && withdrawCapBase < suppliedBase;
    const amountBase = parseTokenAmount(amount, CBBTC.decimals);
    const exceeds = !withdrawAll && amountBase !== null && amountBase > withdrawCapBase;
    const canSubmit = isOnline
        && !withdraw.isPending
        && !(withdrawAll && cappedByDebt) // 대출 있으면 전량(withdrawAll) 인출 금지
        && (withdrawAll || (amountBase !== null && amountBase > 0n && !exceeds));

    const onMax = (): void =>
    {
        if (cappedByDebt)
        {
            // 대출 유지에 필요한 담보를 남기고 안전 인출 상한까지만 (전량 금지).
            setWithdrawAll(false);
            setAmount(baseToDecimalString(withdrawCapBase, CBBTC.decimals));
        }
        else
        {
            setWithdrawAll(true);
            setAmount(baseToDecimalString(suppliedBase, CBBTC.decimals));
        }
    };

    const onSubmit = (): void =>
    {
        if (!canSubmit)
        {
            return;
        }
        const submitted = withdrawAll ? suppliedBase : (amountBase ?? 0n);
        setLastError(null);
        setNotice(null);
        setResult(null);
        Keyboard.dismiss();
        setProgress({ step: "preparing", state: "running" });
        const token = sign.begin();
        withdraw.mutate(
            {
                liquidityBase: amountBase ?? 0n,
                withdrawAll,                onStep: (step) => { if (sign.isCurrent(token)) setProgress({ step, state: "running" }); },
            },
            {
                onSuccess: (res) =>
                {
                    if (!sign.isCurrent(token)) return;
                    setProgress(null);
                    setResult({ amountBase: submitted, signature: res.signature });
                    setAmount("");
                    setWithdrawAll(false);
                },
                onError: (err) =>
                {
                    if (!sign.isCurrent(token)) return;
                    setProgress((prev) => (prev ? { ...prev, state: "error" } : null));
                    const cancelled = isUserRejection(err.message);
                    const authFailed = isAuthFailure(err.message);
                    if (authFailed)
                    {
                        // 한 번이라도 인증 실패가 나면 그 시점부터 stale 로 마킹 — 다음 진입 즉시 배너 노출.
                        void markAuthFailureNow();
                    }
                    const noticeKey = pickEarnNoticeHintKey({ message: err.message, authFailed, solGasLow, cancelled });
                    const noticeMsg = noticeKey ? t(noticeKey) : null;
                    setNotice(noticeMsg);
                    setLastError(noticeMsg || cancelled ? null : err.message);
                    showToast(cancelled ? t("errors.userCancelled") : t("earn.withdraw.errorPrefix"), { variant: cancelled ? "info" : "error", durationMs: 5000 });
                },
            },
        );
    };

    const onCancelSign = (): void =>
    {
        sign.cancel();
        withdraw.reset();
        setProgress(null);
        setNotice(t("common.signCancelled"));
        setLastError(null);
    };

    if (result)
    {
        const deltaUsd = cbbtcPriceUsd !== undefined
            ? (Number(result.amountBase) / 10 ** CBBTC.decimals) * cbbtcPriceUsd
            : null;
        const deltaText = `-${baseToDecimalString(result.amountBase, CBBTC.decimals)} cbBTC${deltaUsd !== null ? `  (≈ ${formatUsd(deltaUsd)})` : ""}`;
        return (
            <LendingResultCard
                title={t("earn.withdraw.completed")}
                deltaText={deltaText}
                signature={result.signature}
                onDone={() => { setResult(null); setProgress(null); }}
                styles={styles}
                palette={palette}
                t={t}
            />
        );
    }

    return (
        <View style={styles.card}>
            <View style={styles.supplyHeaderRow}>
                <Text style={styles.cardTitle}>{t("earn.withdraw.heading")}</Text>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t("common.max")}
                    onPress={onMax}
                    disabled={withdrawCapBase <= 0n || withdraw.isPending}
                    style={({ pressed }) => [styles.maxBtn, pressed && { opacity: 0.6 }]}
                >
                    <Text style={styles.maxBtnText}>{t("common.max")}</Text>
                </Pressable>
            </View>
            <Text style={styles.balanceLine}>
                {t("earn.withdraw.supplied", { amount: formatTokenAmount(suppliedCbbtc, CBBTC.decimals) })}
            </Text>
            {cappedByDebt
                ? (
                    <Text style={styles.balanceLine}>
                        {t("earn.withdraw.maxWithdrawableHint", { amount: formatTokenAmount(maxWithdrawableCbbtc, CBBTC.decimals) })}
                    </Text>
                )
                : null}
            <TextInput
                style={[styles.input, exceeds && styles.inputError]}
                value={amount}
                onChangeText={(v) => { setWithdrawAll(false); setAmount(v); }}
                onFocus={onFocusInput}
                keyboardType="decimal-pad"
                placeholder={t("earn.withdraw.placeholder")}
                placeholderTextColor={palette.textDim}
                editable={!withdraw.isPending}
                maxLength={20}
                accessibilityLabel={t("earn.withdraw.heading")}
            />
            {exceeds
                ? <Text style={styles.exceedHint}>{t("earn.supply.exceeds")}</Text>
                : null}
            <LowSolGasWarn show={solGasLow && !notice} uiAmount={solBalance.data?.uiAmount} styles={styles} palette={palette} t={t} />
            <WalletTrustHint />
            <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !canSubmit, busy: withdraw.isPending }}
                disabled={!canSubmit}
                onPress={() => onSubmit()}
                style={[styles.button, !canSubmit && styles.buttonDisabled]}
            >
                {withdraw.isPending
                    ? <ActivityIndicator color={palette.textInverse} />
                    : <Text style={styles.buttonText}>{t("earn.withdraw.button")}</Text>}
            </Pressable>

            <TxProgressModal progress={progress} title={t("txProgress.processing")} onCancel={onCancelSign} cancelLabel={t("common.cancel_pending")} hint={t("common.walletTrust.caption")} />

            {notice
                ? (
                    <View style={styles.infoBox}>
                        <Ionicons name="information-circle-outline" size={18} color={palette.textMuted} />
                        <Text style={styles.infoText}>{notice}</Text>
                    </View>
                )
                : lastError
                    ? (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorTitle}>{t("earn.withdraw.errorPrefix")} · {t("earn.supply.copyHint")}</Text>
                            <Text style={styles.errorDetail} selectable>{lastError}</Text>
                        </View>
                    )
                    : null}

        </View>
    );
}

interface BorrowFormProps
{
    owner: PublicKey;
    maxBorrowableUsd: number;
    styles: ReturnType<typeof makeStyles>;
    palette: ThemePalette;
    t: ReturnType<typeof useTranslation>["t"];
    onFocusInput: () => void;
}

function BorrowForm({ owner, maxBorrowableUsd, styles, palette, t, onFocusInput }: BorrowFormProps): React.JSX.Element
{
    const { isOnline } = useNetworkStatus();
    const { showToast } = useToast();
    const borrow = useBorrowLending();
    const sign = useCancellableSign();
    const solBalance = useTokenBalance(SOL, owner);
    const solGasLow = isSolGasLow(solBalance.data?.amount);
    const [amount, setAmount] = useState("");
    const [progress, setProgress] = useState<{ step: TxStep; state: ProgressState } | null>(null);
    const [result, setResult] = useState<SupplyResultView | null>(null);
    const [lastError, setLastError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [consentGiven, setConsentGiven] = useState(false);
    const [consentOpen, setConsentOpen] = useState(false);

    useEffect(() =>
    {
        void loadBorrowConsent().then(setConsentGiven).catch(() => undefined);
    }, []);

    // 차입 가능 최대치(USDC ≈ allowedBorrowValue 잔여). base 로 환산해 초과 검증.
    const maxBorrowableBase = BigInt(Math.floor(maxBorrowableUsd * 10 ** USDC.decimals));
    // 안전 MAX = 한도의 80%. 끝까지(=100%, health~1.0) 차입 시 즉시 청산 위험이라 여유를 둠.
    const safeMaxBase = (maxBorrowableBase * 80n) / 100n;
    const amountBase = parseTokenAmount(amount, USDC.decimals);
    const exceedsMax = amountBase !== null && amountBase > maxBorrowableBase;
    const canSubmit = isOnline && !borrow.isPending && amountBase !== null && amountBase > 0n && !exceedsMax;

    const runBorrow = (): void =>
    {
        if (amountBase === null)
        {
            return;
        }
        const submitted = amountBase;
        setLastError(null);
        setNotice(null);
        setResult(null);
        Keyboard.dismiss();
        setProgress({ step: "preparing", state: "running" });
        const token = sign.begin();
        borrow.mutate(
            {
                usdcAmountBase: amountBase,                onStep: (step) => { if (sign.isCurrent(token)) setProgress({ step, state: "running" }); },
            },
            {
                onSuccess: (res) =>
                {
                    if (!sign.isCurrent(token)) return;
                    setProgress(null);
                    setResult({ amountBase: submitted, signature: res.signature });
                    setAmount("");
                },
                onError: (err) =>
                {
                    if (!sign.isCurrent(token)) return;
                    setProgress((prev) => (prev ? { ...prev, state: "error" } : null));
                    const cancelled = isUserRejection(err.message);
                    const authFailed = isAuthFailure(err.message);
                    if (authFailed)
                    {
                        // borrow 도 다른 폼처럼 인증 실패 시 stale 마킹 (재연결 배너)
                        void markAuthFailureNow();
                    }
                    // 오라클 지연·SOL 부족은 안내 박스로, 취소는 raw 숨김. 그 외만 raw 표시.
                    const noticeKey = pickEarnNoticeHintKey({ message: err.message, authFailed, solGasLow, cancelled });
                    const noticeMsg = noticeKey ? t(noticeKey) : null;
                    setNotice(noticeMsg);
                    setLastError(noticeMsg || cancelled ? null : err.message);
                    showToast(cancelled ? t("errors.userCancelled") : t("earn.borrow.errorPrefix"), { variant: cancelled ? "info" : "error", durationMs: 5000 });
                },
            },
        );
    };

    const onSubmit = (): void =>
    {
        if (!canSubmit)
        {
            return;
        }
        if (consentGiven)
        {
            runBorrow();
        }
        else
        {
            setConsentOpen(true);
        }
    };

    const onConsentConfirm = (): void =>
    {
        setConsentOpen(false);
        void saveBorrowConsent();
        setConsentGiven(true);
        runBorrow();
    };

    const onCancelSign = (): void =>
    {
        sign.cancel();
        borrow.reset();
        setProgress(null);
        setNotice(t("common.signCancelled"));
        setLastError(null);
    };

    if (result)
    {
        return (
            <LendingResultCard
                title={t("earn.borrow.completed")}
                deltaText={`+${baseToDecimalString(result.amountBase, USDC.decimals)} USDC`}
                subline={t("earn.borrow.checkHealth")}
                signature={result.signature}
                onDone={() => { setResult(null); setProgress(null); }}
                styles={styles}
                palette={palette}
                t={t}
            />
        );
    }

    return (
        <View style={styles.card}>
            <View style={styles.supplyHeaderRow}>
                <Text style={styles.cardTitle}>{t("earn.borrow.heading")}</Text>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t("earn.borrow.safeMax")}
                    onPress={() => setAmount(baseToDecimalString(safeMaxBase, USDC.decimals))}
                    disabled={safeMaxBase <= 0n || borrow.isPending}
                    style={({ pressed }) => [styles.maxBtn, pressed && { opacity: 0.6 }]}
                >
                    <Text style={styles.maxBtnText}>{t("earn.borrow.safeMax")}</Text>
                </Pressable>
            </View>
            <Text style={styles.balanceLine}>
                {t("earn.borrow.maxBorrowable", { amount: maxBorrowableUsd.toLocaleString("en-US", { maximumFractionDigits: 6 }) })}
            </Text>
            <Text style={styles.balanceLine}>{t("earn.borrow.hint")}</Text>
            <TextInput
                style={[styles.input, exceedsMax && styles.inputError]}
                value={amount}
                onChangeText={setAmount}
                onFocus={onFocusInput}
                keyboardType="decimal-pad"
                placeholder={t("earn.borrow.placeholder")}
                placeholderTextColor={palette.textDim}
                editable={!borrow.isPending}
                maxLength={20}
                accessibilityLabel={t("earn.borrow.heading")}
            />
            {exceedsMax
                ? <Text style={styles.exceedHint}>{t("earn.borrow.exceedsMax")}</Text>
                : null}
            {/* 차입 시점 안내 — 표시액은 USDC 부채의 USD 가치라, USDC≈$0.9998 + 이자 때문에 입력값과
                미세하게 다르게 보인다(예: 2 USDC → ~1.9996). 상환 때 혼선을 미리 없앤다. */}
            <View style={styles.infoBox}>
                <Ionicons name="information-circle-outline" size={18} color={palette.textMuted} />
                <Text style={styles.infoText}>{t("earn.borrow.usdValueNotice")}</Text>
            </View>
            <LowSolGasWarn show={solGasLow && !notice} uiAmount={solBalance.data?.uiAmount} styles={styles} palette={palette} t={t} />
            <WalletTrustHint />
            <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !canSubmit, busy: borrow.isPending }}
                disabled={!canSubmit}
                onPress={() => onSubmit()}
                style={[styles.button, !canSubmit && styles.buttonDisabled]}
            >
                {borrow.isPending
                    ? <ActivityIndicator color={palette.textInverse} />
                    : <Text style={styles.buttonText}>{t("earn.borrow.button")}</Text>}
            </Pressable>

            <TxProgressModal progress={progress} title={t("txProgress.processing")} onCancel={onCancelSign} cancelLabel={t("common.cancel_pending")} hint={t("common.walletTrust.caption")} />

            {notice
                ? (
                    <View style={styles.infoBox}>
                        <Ionicons name="information-circle-outline" size={18} color={palette.textMuted} />
                        <Text style={styles.infoText}>{notice}</Text>
                    </View>
                )
                : lastError
                    ? (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorTitle}>{t("earn.borrow.errorPrefix")} · {t("earn.supply.copyHint")}</Text>
                            <Text style={styles.errorDetail} selectable>{lastError}</Text>
                        </View>
                    )
                    : null}

            <BorrowConsentModal visible={consentOpen} onConfirm={onConsentConfirm} onCancel={() => setConsentOpen(false)} />
        </View>
    );
}

interface RepayFormProps
{
    owner: PublicKey | null;
    borrowedUsd: number;
    styles: ReturnType<typeof makeStyles>;
    palette: ThemePalette;
    t: ReturnType<typeof useTranslation>["t"];
    onFocusInput: () => void;
}

function RepayForm({ owner, borrowedUsd, styles, palette, t, onFocusInput }: RepayFormProps): React.JSX.Element
{
    const { isOnline } = useNetworkStatus();
    const { showToast } = useToast();
    const repay = useRepayLending();
    const sign = useCancellableSign();
    const walletUsdc = useTokenBalance(USDC, owner);
    const solBalance = useTokenBalance(SOL, owner);
    const solGasLow = isSolGasLow(solBalance.data?.amount);
    const [amount, setAmount] = useState("");
    const [repayAll, setRepayAll] = useState(false);
    const [progress, setProgress] = useState<{ step: TxStep; state: ProgressState } | null>(null);
    const [result, setResult] = useState<SupplyResultView | null>(null);
    const [lastError, setLastError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    // USDC ≈ $1 이므로 borrowedUsd 를 USDC 부채로 근사.
    const debtBase = BigInt(Math.ceil(borrowedUsd * 10 ** USDC.decimals));
    const amountBase = parseTokenAmount(amount, USDC.decimals);
    const exceeds = !repayAll && amountBase !== null && amountBase > debtBase;

    // 지갑 USDC 가 상환액보다 적으면 트랜잭션은 SPL Token "insufficient funds"(0x1)로 실패한다.
    // 부분 상환은 입력액(amountBase)이 그대로 온체인 전송되므로 정확히 비교 가능 → 사전 차단해 헛된
    // 시뮬레이션/지갑 프롬프트를 막는다.
    // 전액 상환(repayAll)은 온체인이 raw 토큰 부채를 u64::MAX 로 정산하는데, debtBase 는 USD 환산값
    // (USDC oracle price 반영)이라 price>1 일 때 실제 토큰 부채를 과대평가할 수 있다 → 정상 거래를
    // 잘못 막지 않도록 사전 차단하지 않고, 실패 시 reactive 안내(earn.repay.insufficientUsdc)에 맡긴다.
    // 잔액 로딩 전(undefined)엔 막지 않는다.
    const walletUsdcBase = walletUsdc.data?.amount ?? 0n;
    const insufficientUsdc = !repayAll
        && walletUsdc.data !== undefined
        && amountBase !== null && amountBase > 0n
        && walletUsdcBase < amountBase;

    // 전액 상환(repayAll) 지갑 부족 사전 차단: debtBase 는 USD 환산이라 USDC price≤1(상시 ~0.9998)에선
    // 실제 토큰 부채를 과소평가하므로 walletUsdc < debtBase 면 부족이 거의 확실하다. price>1 의 과대평가
    // 오탐을 피하려 0.1% 버퍼를 둔다(USDC 가 이 이상 벗어나는 일은 거의 없음). 부족이 명확하면 canSubmit
    // 에서 막아 헛된 지갑 프롬프트/실패 tx(SPL Token insufficient funds — U64_MAX 정산)를 사전에 방지한다.
    const usdcLikelyShortForAll = repayAll
        && walletUsdc.data !== undefined
        && debtBase > 0n
        && walletUsdcBase < (debtBase * 999n) / 1000n;

    const canSubmit = isOnline
        && !repay.isPending
        && !insufficientUsdc
        && !usdcLikelyShortForAll
        && (repayAll || (amountBase !== null && amountBase > 0n && !exceeds));

    const onMax = (): void =>
    {
        setRepayAll(true);
        setAmount(baseToDecimalString(debtBase, USDC.decimals));
    };

    const onSubmit = (): void =>
    {
        if (!canSubmit)
        {
            return;
        }
        const submitted = repayAll ? debtBase : (amountBase ?? 0n);
        setLastError(null);
        setNotice(null);
        setResult(null);
        Keyboard.dismiss();
        setProgress({ step: "preparing", state: "running" });
        const token = sign.begin();
        repay.mutate(
            {
                usdcAmountBase: amountBase ?? 0n,
                repayAll,                onStep: (step) => { if (sign.isCurrent(token)) setProgress({ step, state: "running" }); },
            },
            {
                onSuccess: (res) =>
                {
                    if (!sign.isCurrent(token)) return;
                    setProgress(null);
                    setResult({ amountBase: submitted, signature: res.signature });
                    setAmount("");
                    setRepayAll(false);
                },
                onError: (err) =>
                {
                    if (!sign.isCurrent(token)) return;
                    setProgress((prev) => (prev ? { ...prev, state: "error" } : null));
                    // 오라클 지연·SOL 부족 → 안내 박스(notice). 취소 → raw 숨김. dust(6092) → 안내+raw. 그 외 raw.
                    const cancelled = isUserRejection(err.message);
                    const authFailed = isAuthFailure(err.message);
                    if (authFailed)
                    {
                        // 한 번이라도 인증 실패가 나면 그 시점부터 stale 로 마킹 — 다음 진입 즉시 배너 노출.
                        void markAuthFailureNow();
                    }
                    // USDC(상환 토큰) 부족 — Token program "insufficient funds"(lamports 아님). SOL 부족과 구분해
                    // 전용 안내를 띄운다(이자로 부채가 빌린 액보다 커 전액 상환에 USDC 가 모자란 케이스 포함).
                    const usdcShortfall = !cancelled && isInsufficientFunds(err.message) && !isInsufficientLamports(err.message);
                    const noticeKey = pickEarnNoticeHintKey({ message: err.message, authFailed, solGasLow, cancelled });
                    const noticeMsg = usdcShortfall ? t("earn.repay.insufficientUsdc") : (noticeKey ? t(noticeKey) : null);
                    setNotice(noticeMsg);
                    const isDust = /6092|remaining too small/i.test(err.message);
                    setLastError(noticeMsg || cancelled ? null : (isDust ? `${t("earn.repay.dustHint")}\n\n${err.message}` : err.message));
                    showToast(cancelled ? t("errors.userCancelled") : t("earn.repay.errorPrefix"), { variant: cancelled ? "info" : "error", durationMs: 5000 });
                },
            },
        );
    };

    const onCancelSign = (): void =>
    {
        sign.cancel();
        repay.reset();
        setProgress(null);
        setNotice(t("common.signCancelled"));
        setLastError(null);
    };

    if (result)
    {
        return (
            <LendingResultCard
                title={t("earn.repay.completed")}
                deltaText={`-${baseToDecimalString(result.amountBase, USDC.decimals)} USDC`}
                signature={result.signature}
                onDone={() => { setResult(null); setProgress(null); }}
                styles={styles}
                palette={palette}
                t={t}
            />
        );
    }

    return (
        <View style={styles.card}>
            <View style={styles.supplyHeaderRow}>
                <Text style={styles.cardTitle}>{t("earn.repay.heading")}</Text>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t("common.max")}
                    onPress={onMax}
                    disabled={debtBase <= 0n || repay.isPending}
                    style={({ pressed }) => [styles.maxBtn, pressed && { opacity: 0.6 }]}
                >
                    <Text style={styles.maxBtnText}>{t("common.max")}</Text>
                </Pressable>
            </View>
            <Text style={styles.balanceLine}>
                {t("earn.repay.debt", { amount: borrowedUsd.toLocaleString("en-US", { maximumFractionDigits: 6 }) })}
            </Text>
            <Text style={styles.balanceLine}>
                {t("earn.repay.walletBalance", {
                    amount: formatTokenAmount(walletUsdc.data?.uiAmount ?? 0, USDC.decimals),
                })}
            </Text>
            <TextInput
                style={[styles.input, exceeds && styles.inputError]}
                value={amount}
                onChangeText={(v) => { setRepayAll(false); setAmount(v); }}
                onFocus={onFocusInput}
                keyboardType="decimal-pad"
                placeholder={t("earn.repay.placeholder")}
                placeholderTextColor={palette.textDim}
                editable={!repay.isPending}
                maxLength={20}
                accessibilityLabel={t("earn.repay.heading")}
            />
            {/* 상환 시점 안내 — 표시 부채는 USDC 부채의 USD 가치(USDC≈$0.9998)+이자라, 빌린 숫자와
                미세하게 달라 보이는 이유를 설명(BorrowForm 안내와 짝). */}
            <View style={styles.infoBox}>
                <Ionicons name="information-circle-outline" size={18} color={palette.textMuted} />
                <Text style={styles.infoText}>{t("earn.repay.usdValueNotice")}</Text>
            </View>
            {(insufficientUsdc || usdcLikelyShortForAll) && !notice
                ? (
                    <View style={styles.gasWarnBox} accessible accessibilityRole="alert" accessibilityLabel={t("earn.repay.insufficientUsdc")}>
                        <Ionicons name="alert-circle-outline" size={16} color={palette.warn} importantForAccessibility="no" />
                        <Text style={styles.gasWarnText}>{t("earn.repay.insufficientUsdc")}</Text>
                    </View>
                )
                : null}
            <LowSolGasWarn show={solGasLow && !notice} uiAmount={solBalance.data?.uiAmount} styles={styles} palette={palette} t={t} />
            <WalletTrustHint />
            <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !canSubmit, busy: repay.isPending }}
                disabled={!canSubmit}
                onPress={() => onSubmit()}
                style={[styles.button, !canSubmit && styles.buttonDisabled]}
            >
                {repay.isPending
                    ? <ActivityIndicator color={palette.textInverse} />
                    : <Text style={styles.buttonText}>{t("earn.repay.button")}</Text>}
            </Pressable>

            <TxProgressModal progress={progress} title={t("txProgress.processing")} onCancel={onCancelSign} cancelLabel={t("common.cancel_pending")} hint={t("common.walletTrust.caption")} />

            {lastError
                ? (
                    <View style={styles.errorBox}>
                        <Text style={styles.errorTitle}>{t("earn.repay.errorPrefix")} · {t("earn.supply.copyHint")}</Text>
                        <Text style={styles.errorDetail} selectable>{lastError}</Text>
                    </View>
                )
                : null}

            {notice
                ? (
                    <View style={styles.infoBox}>
                        <Ionicons name="information-circle-outline" size={18} color={palette.textMuted} />
                        <Text style={styles.infoText}>{notice}</Text>
                    </View>
                )
                : null}

        </View>
    );
}

function Row({ label, value, styles, hint, hintLabel }: { label: string; value: string; styles: ReturnType<typeof makeStyles>; hint?: string; hintLabel?: string }): React.JSX.Element
{
    const [expanded, setExpanded] = useState(false);
    if (hint === undefined)
    {
        return (
            <View style={styles.row}>
                <Text style={styles.rowLabel}>{label}</Text>
                <Text style={styles.rowValue}>{value}</Text>
            </View>
        );
    }
    return (
        <View>
            <View style={styles.row}>
                <View style={styles.rowLabelGroup}>
                    <Text style={styles.rowLabel}>{label}</Text>
                    <InfoDot
                        expanded={expanded}
                        onPress={() => setExpanded((v) => !v)}
                        accessibilityLabel={hintLabel ?? label}
                    />
                </View>
                <Text style={styles.rowValue}>{value}</Text>
            </View>
            {expanded && <Text style={styles.healthHint}>{hint}</Text>}
        </View>
    );
}

interface PositionDetailProps
{
    data: NonNullable<ReturnType<typeof useKaminoPosition>["data"]>;
    styles: ReturnType<typeof makeStyles>;
    palette: ThemePalette;
    t: ReturnType<typeof useTranslation>["t"];
}

function PositionDetail({ data, styles, palette, t }: PositionDetailProps): React.JSX.Element
{
    const zoneColor = riskColor(data.riskZone, palette);
    return (
        <View style={styles.rows}>
            <Row label={t("earn.position.supplied")} value={formatUsd(data.suppliedUsd)} styles={styles} />
            <Row label={t("earn.position.borrowed")} value={formatUsd(data.borrowedUsd)} styles={styles} />
            <Row label={t("earn.position.net")} value={formatUsd(data.netValueUsd)} styles={styles} />
            <View>
                <View style={styles.row}>
                    <Text style={styles.rowLabel}>{t("earn.position.health")}</Text>
                    <Text style={[styles.rowValue, { color: zoneColor }]}>
                        {data.healthFactor === null ? "—" : data.healthFactor.toFixed(2)}
                    </Text>
                </View>
                {data.healthFactor !== null && (
                    <Text style={styles.healthHint}>{t("earn.position.healthHint")}</Text>
                )}
            </View>
            <View style={styles.row}>
                <Text style={styles.rowLabel}>{t("earn.position.liqPrice")}</Text>
                <Text style={[styles.rowValue, { color: zoneColor }]}>
                    {data.cbbtcLiquidationPriceUsd === null ? "—" : formatUsd(data.cbbtcLiquidationPriceUsd)}
                </Text>
            </View>
        </View>
    );
}

function riskColor(zone: RiskZone, palette: ThemePalette): string
{
    switch (zone)
    {
        case "safe":
            return palette.success;
        case "caution":
        case "danger":
            return palette.warn;
        default:
            return palette.textMuted;
    }
}

const makeStyles = (t: ThemePalette) => ({
    scroll: {
        flexGrow: 1,
        backgroundColor: t.background,
        paddingHorizontal: 20,
        paddingTop: 72,
        paddingBottom: 48,
    },
    header: {
        alignItems: "center" as const,
        marginBottom: 24,
    },
    helpBtn: {
        position: "absolute" as const,
        right: 0,
        top: 0,
        padding: 4,
    },
    title: {
        fontSize: 28,
        fontWeight: "700" as const,
        color: t.text,
    },
    subtitle: {
        marginTop: 4,
        fontSize: 13,
        color: t.textMuted,
        textAlign: "center" as const,
    },
    card: {
        backgroundColor: t.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: t.border,
        padding: 18,
        marginBottom: 14,
    },
    cardTitle: {
        fontSize: 13,
        fontWeight: "700" as const,
        color: t.textMuted,
        textTransform: "uppercase" as const,
        letterSpacing: 1,
        marginBottom: 12,
    },
    rows: {
        gap: 10,
    },
    row: {
        flexDirection: "row" as const,
        justifyContent: "space-between" as const,
        alignItems: "center" as const,
    },
    rowLabel: {
        fontSize: 14,
        color: t.textMuted,
    },
    rowLabelGroup: {
        flexDirection: "row" as const,
        alignItems: "center" as const,
    },
    rowValue: {
        fontSize: 15,
        fontWeight: "600" as const,
        color: t.text,
    },
    // Health 지표가 직관과 반대(1.0 에 가까울수록 위험)라 바로 아래 한 줄 설명을 붙임
    healthHint: {
        marginTop: 3,
        fontSize: 11,
        color: t.textDim,
        lineHeight: 15,
    },
    // "Supply" 동사가 초보에게 낯설어 행동 지점에서 예금 멘탈모델로 한 줄 글로스
    supplyHelper: {
        marginTop: 2,
        marginBottom: 6,
        fontSize: 12,
        color: t.textMuted,
        lineHeight: 16,
    },
    toggle: {
        flexDirection: "row" as const,
        backgroundColor: t.surfaceMuted,
        borderRadius: 12,
        padding: 4,
        marginBottom: 10,
        gap: 4,
    },
    toggleItem: {
        flex: 1,
        paddingVertical: 9,
        borderRadius: 9,
        alignItems: "center" as const,
    },
    toggleItemActive: {
        backgroundColor: t.surface,
        borderWidth: 1,
        borderColor: t.border,
    },
    toggleText: {
        fontSize: 14,
        fontWeight: "600" as const,
        color: t.textMuted,
    },
    toggleTextActive: {
        color: t.text,
        fontWeight: "700" as const,
    },
    supplyHeaderRow: {
        flexDirection: "row" as const,
        justifyContent: "space-between" as const,
        alignItems: "center" as const,
    },
    maxBtn: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: t.borderStrong,
    },
    maxBtnText: {
        fontSize: 12,
        fontWeight: "700" as const,
        color: t.text,
    },
    balanceLine: {
        fontSize: 12,
        color: t.textMuted,
        marginBottom: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: t.border,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
        color: t.text,
        backgroundColor: t.surfaceMuted,
        marginBottom: 12,
    },
    inputError: {
        borderColor: t.warn,
    },
    exceedHint: {
        fontSize: 12,
        color: t.warn,
        marginTop: -6,
        marginBottom: 10,
    },
    button: {
        backgroundColor: t.primary,
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: "center" as const,
        justifyContent: "center" as const,
    },
    buttonDisabled: {
        opacity: 0.4,
    },
    buttonText: {
        color: t.textInverse,
        fontSize: 15,
        fontWeight: "700" as const,
    },
    successHead: {
        flexDirection: "row" as const,
        alignItems: "center" as const,
        gap: 8,
        marginBottom: 10,
    },
    successTitle: {
        fontSize: 18,
        fontWeight: "800" as const,
        color: t.text,
    },
    successDelta: {
        fontSize: 22,
        fontWeight: "800" as const,
        color: t.success,
        marginBottom: 4,
    },
    resultDivider: {
        height: 1,
        backgroundColor: t.border,
        marginVertical: 14,
    },
    resultSubline: {
        fontSize: 13,
        color: t.textMuted,
        marginBottom: 4,
    },
    explorerBtn: {
        flexDirection: "row" as const,
        alignItems: "center" as const,
        justifyContent: "center" as const,
        gap: 6,
        paddingVertical: 11,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: t.border,
        marginTop: 16,
        marginBottom: 8,
    },
    explorerBtnText: {
        fontSize: 14,
        fontWeight: "600" as const,
        color: t.primary,
    },
    muted: {
        fontSize: 14,
        color: t.textDim,
    },
    error: {
        fontSize: 14,
        color: t.warn,
    },
    errorBox: {
        marginTop: 12,
        padding: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: t.warn,
        backgroundColor: t.surfaceMuted,
    },
    infoBox: {
        flexDirection: "row" as const,
        alignItems: "flex-start" as const,
        gap: 8,
        marginTop: 12,
        padding: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: t.border,
        backgroundColor: t.surfaceMuted,
    },
    infoText: {
        flex: 1,
        fontSize: 13,
        lineHeight: 19,
        color: t.textMuted,
    },
    gasWarnBox: {
        flexDirection: "row" as const,
        alignItems: "flex-start" as const,
        gap: 8,
        marginTop: -4,
        marginBottom: 12,
        padding: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: t.warn,
        backgroundColor: t.surfaceMuted,
    },
    gasWarnText: {
        flex: 1,
        fontSize: 12,
        lineHeight: 17,
        color: t.warn,
    },
    errorTitle: {
        fontSize: 11,
        fontWeight: "700" as const,
        color: t.warn,
        marginBottom: 6,
    },
    errorDetail: {
        fontSize: 11,
        color: t.text,
        fontFamily: "monospace" as const,
    },
    disclaimer: {
        marginTop: 8,
        fontSize: 11,
        color: t.textDim,
        textAlign: "center" as const,
        lineHeight: 16,
    },
});
