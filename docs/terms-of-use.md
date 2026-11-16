---
title: Terms of Use
---

# Terms of Use — Solana cbBTC

**Effective date**: 2026-11-16
**Version**: 0.5.9 (applies to app version 0.5.9 and later, until replaced)

These Terms of Use ("Terms") are the end-user license agreement (EULA) for the **Solana cbBTC** Android application (package `com.seekerbtcfi.app`, "the app"), distributed through the Solana Mobile dApp Store. These Terms are an agreement between you and the developer, who maintains the app on GitHub as **dhryoo** ("the developer", "we", "us"). The source code is copyright the Solana cbBTC Contributors and licensed under the MIT License ([project repository](https://github.com/dhryoo/solana-cbbtc)).

By installing or using the app, you agree to these Terms. If you do not agree, do not install or use the app. You can open these Terms and the Privacy Policy at any time from **Settings → Legal** in the app, and at <https://dhryoo.cloud/terms-of-use>.

## TL;DR

- The app is a **self-custody tool**. You hold your own keys in your own wallet, and you sign every transaction yourself.
- We do **not** custody your funds, run a backend that handles your transactions, or have any ability to reverse a transaction.
- The app is a user interface for **third-party services and protocols**: Jupiter (swaps), Kamino (lending and borrowing), and Atomiq with independent liquidity providers (Lightning). They are not run by us.
- **Borrowing can be liquidated. Lightning is experimental.** Both can lose you money. Read section 6.
- The app itself is **free and charges no fee**. Network fees and third-party fees still apply.
- The app is provided **AS IS**, with no warranties. You bear sole responsibility for your funds.
- **Solana Mobile is not a party to these Terms** and has no responsibility to you for the app (section 11).
- Released under the [MIT License](https://github.com/dhryoo/solana-cbbtc/blob/main/LICENSE). Source code is public.

---

## 1. What the app does

Solana cbBTC is an open-source mobile dApp for the Solana Seeker and other Android devices. It lets you:

- **Wallet**: connect a wallet you control through the Solana Mobile Wallet Adapter (MWA), including Seeker's Seed Vault. The app identifies itself to your wallet as "Solana cbBTC" with the domain `https://dhryoo.cloud`.
- **Balances and history**: view on-chain balances (cbBTC, SOL, USDC, SKR) and recent transaction history for your wallet, and see whether the wallet holds a Seeker Genesis Token.
- **Swap**: request quotes from the public Jupiter Swap API and sign swap transactions in your wallet. You choose a slippage tolerance (0.1%, 0.5% or 1%; default 0.5%).
- **Earn (lending and borrowing)**: supply cbBTC to the Kamino K-Lend main market, withdraw it, borrow USDC against your supplied cbBTC as collateral, and repay. The app builds these transactions and you sign them in your wallet.
- **Lightning (experimental)**: pay Lightning invoices, LNURLs or lightning addresses from USDC, SOL or cbBTC, and receive Lightning payments into USDC or SOL, through Atomiq HTLC escrow swaps on Solana with independent liquidity providers. Paying from cbBTC first swaps it to USDC through Jupiter. The amount per payment is capped at **100,000 sats**.
- **Other features**: App Lock (uses your device's biometric or screen lock), QR code scanning of Lightning invoices, LNURLs and lightning addresses in the Lightning tab (the camera is used only while the scanner is open, and decoding happens on the device), local notifications after a successful swap, an update check against the project's GitHub Releases, in-app guides, and Korean, English, Vietnamese and Chinese interface languages.
- **Explorer links**: open transactions or your wallet account on Solscan when you tap a link.

The app **does not**:

- Hold, see, manage or custody your private keys or recovery phrase. They stay inside your wallet (Seed Vault, Phantom, Solflare, etc.).
- Run any backend that receives your transactions, keys or account data, an account system or a server-side wallet. There is no account to create. The developer's only server hosts these documents and the app-identity files your wallet may check (`dhryoo.cloud`).
- Operate as a bank, lender, money services business, broker, exchange, custodian or fiduciary on your behalf. The app is non-custodial software, not a regulated financial service. Lending, borrowing and Lightning swaps are provided by independent third-party protocols and liquidity providers, not by us.

## 2. License

Subject to these Terms, we grant you a personal, non-exclusive, non-transferable, revocable license to install and use the app on Android devices you own or control. The app's source code is separately available under the [MIT License](https://github.com/dhryoo/solana-cbbtc/blob/main/LICENSE). Where the MIT License grants you broader rights to the source code, those rights apply to the source code.

## 3. Eligibility

You must be **at least 18 years old**, legally capable of entering into binding agreements, and not:

- located in, or a resident of, a country or region subject to comprehensive U.S. or other applicable embargoes or sanctions (including Cuba, Iran, North Korea, Syria, and the Crimea, Donetsk (DNR) and Luhansk (LNR) regions); or
- listed on, or owned or controlled by anyone listed on, a sanctions list such as the U.S. Specially Designated Nationals (SDN) list.

The app is not offered where its use is prohibited. **You are responsible for making sure that swapping, lending, borrowing and Lightning payments are legal for you where you live.**

## 4. Your responsibilities

You agree to:

- **Safeguard your own keys.** If your wallet's recovery phrase is compromised, your funds may be irretrievably lost. The app cannot recover keys.
- **Verify every transaction.** Check the amounts, slippage, minimum receive, fees, loan-to-value and invoice details shown in the app and in your wallet before you sign.
- **Confirm the borrowing risks.** Before your first borrow, the app asks you to confirm the borrowing risks in section 6; that confirmation is stored only on your device.
- **Monitor your loans.** If you borrow, keep watching your loan-to-value (LTV) and repay or add collateral when needed. The app shows a recommended maximum LTV of 50% and warns at 60%, but it does **not** send alerts and cannot act for you.
- **Complete Lightning refunds and claims.** If a Lightning swap fails, you must open the Lightning tab and sign the refund. To receive, you must sign the claim after the sender pays. Both need SOL for network fees and rent. Do not uninstall the app or clear its data while a Lightning swap is in progress (see section 7).
- **Keep some SOL** in your wallet for network fees, priority fees and rent deposits.
- **Use the app only for lawful purposes.** You will not use the app to launder funds, evade sanctions, finance terrorism or violate applicable laws.
- **Comply with the tax and reporting obligations** of your jurisdiction. The app provides no tax reporting.
- **Test with small amounts first.** The app executes real transactions on Solana mainnet. There is no testnet mode.

## 5. Fees

The app is free to download and **charges no fee of its own** on swaps, lending, borrowing or Lightning payments. Third-party and network costs still apply, including:

- Solana network fees and priority fees (swaps use a "high" priority fee capped at 0.001 SOL; lending transactions add a priority fee)
- rent deposits for new token accounts and swap escrows (refundable where the protocol allows)
- Jupiter route price impact and slippage
- Kamino interest on borrowed USDC and any Kamino protocol fees
- the Atomiq liquidity provider fee (around 0.5%) plus Lightning routing fees, and a small buffer on the cbBTC-to-USDC pre-swap when paying from cbBTC

These costs are set by third parties and the network, may change at any time, and are not refunded by us.

## 6. Risks you accept

Using the app involves serious risks. You may lose some or all of the assets you use with it. By using the app you accept these risks, including:

- **Irreversible transactions.** On-chain transactions and Lightning payments cannot be cancelled or reversed once confirmed. A payment sent to the wrong invoice or address is lost.
- **Smart-contract and protocol risk.** Jupiter routes, the Kamino lending program and the Atomiq HTLC escrow program may contain bugs, be exploited, be paused or be changed by their operators.
- **Liquidation risk (borrowing).** If the value of your cbBTC collateral falls or your debt grows, your position can be **liquidated** by the Kamino protocol, and you can lose part of your collateral plus a liquidation penalty. Liquidation can happen fast, without notice from the app.
- **Oracle, interest-rate and parameter risk.** Kamino relies on price oracles that may be wrong or delayed. Interest rates, LTV limits, caps and other parameters are set by Kamino and can change at any time. You may be unable to withdraw when a market's liquidity is fully lent out.
- **Lightning and liquidity provider risk (experimental).** Lightning payments rely on independent Atomiq liquidity providers that may be offline, lack liquidity, quote unfavourable prices or fail to complete a swap. HTLC swaps have expiry times: a refund becomes available only after a timeout and only after you sign it, and a receive must be claimed before its deadline. If a deadline passes or swap data is lost, funds may be delayed or lost. The feature is experimental and capped at 100,000 sats.
- **Wrapped and stable asset risk.** cbBTC is issued and redeemed by Coinbase, and USDC by Circle. Either may lose its peg, be frozen, or change its terms.
- **Network risk.** Solana or the Lightning Network may be congested or halted. Transactions can fail or expire, and fees paid for a failed transaction are not returned.
- **Third-party availability.** RPC providers, the Jupiter API, Atomiq liquidity providers, wallets and the dApp Store may become unavailable, rate-limited or discontinued, which can stop the app from working.
- **Device risk.** Loss, theft, malware or compromise of your device or wallet.
- **Regulatory and tax risk.** Laws on digital assets, lending and payments are uncertain and may change in ways that affect you.

## 7. Local data and swap state

The app stores its settings, your wallet session and in-progress Lightning swap data **only on your device**. It is not backed up to Google Drive. If you clear the app's data or uninstall the app while a Lightning swap is unfinished, the information needed to refund or claim it is deleted and cannot be restored. Disconnecting your wallet does not delete it. See the [Privacy Policy](/privacy-policy) for details.

## 8. No financial advice

Information shown in the app, including swap quotes, price impact, routes, balances, supply and borrow rates, LTV figures, liquidity provider quotes and guide content, is provided for convenience only and **does not constitute financial, investment, tax or legal advice**. Token prices and Bitcoin-pegged token mechanisms (including cbBTC's redemption model) are controlled by third-party issuers such as Coinbase, not by the app or its developer.

## 9. Third-party services

The app interacts with the following third-party services. Their own terms and policies apply to their part of each transaction:

- **Solana RPC providers**: Helius (primary in the released app), with Allnodes PublicNode (`solana-rpc.publicnode.com`) and dRPC (`solana.drpc.org`) as automatic fallbacks
- **Jupiter Swap API** (`https://lite-api.jup.ag`): quotes and route execution are Jupiter's responsibility
- **Kamino Finance**: the K-Lend lending program and related on-chain programs on Solana
- **Atomiq** and the **independent Lightning liquidity providers** listed in the Atomiq registry, including Atomiq's default intermediary `node3.gethopa.com`, plus the services the Atomiq software uses: Nostr relays, the price sources Binance, OKX, CoinGecko, CoinPaprika and Kraken, and mempool.space
- **The Lightning Network** and, for LNURL or lightning-address payments, the recipient's own server
- **Coinbase** (cbBTC issuer) and **Circle** (USDC issuer)
- **Your wallet app** (Seed Vault, Phantom, Solflare, etc.)
- **GitHub**: hosts the source code, the release information used by the update check, and the Atomiq liquidity provider registry
- **Google ML Kit**: bundled with the QR scanner; decodes on the device, and Google's SDK may send usage and diagnostic data to Google
- **Solscan**: used only when you tap an explorer link
- **Solana Mobile dApp Store**: distribution and update channel

These are independent services. The developer does not warrant their availability, accuracy, fees or behavior. The [Privacy Policy](/privacy-policy) describes what data each of them receives.

Statements in the app such as "audited smart contracts" or "you get your funds back by signing a refund" describe how these protocols are designed to work. They are not a guarantee by the developer; see sections 6 and 10.

## 10. No warranties

THE APP IS PROVIDED **"AS IS" AND "AS AVAILABLE"** WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING WITHOUT LIMITATION ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, NON-INFRINGEMENT, ACCURACY, RELIABILITY OR UNINTERRUPTED OPERATION. THIS DISCLAIMER IS MADE BY THE DEVELOPER AND CONTRIBUTORS AND **ON BEHALF OF THE SOLANA MOBILE PARTIES** (defined in section 11).

The developer does not guarantee that:

- the app will be free of bugs, defects or security vulnerabilities
- swaps, lending transactions or Lightning swaps will execute successfully, at the quoted price, or in time
- slippage tolerance, LTV warnings or buffers will be enough under all market conditions
- refunds or claims of Lightning swaps will always be possible
- the app will remain compatible with future Android, wallet, RPC, Jupiter, Kamino or Atomiq versions

## 11. Solana Mobile

"**Solana Mobile Parties**" means Solana Mobile, Inc., its affiliates, and their respective officers, directors, employees, agents and licensors, including the operator of the Solana Mobile dApp Store.

You acknowledge that:

- these Terms are between you and the developer only. **The Solana Mobile Parties are not a party to these Terms** and have **no responsibility or liability** to you for the app, its content, its maintenance or support, or any claim relating to it;
- the warranty disclaimer in section 10 and the limitation of liability in section 12 also protect the Solana Mobile Parties, to the same extent as the developer and to the maximum extent permitted by law; and
- the developer, not Solana Mobile, is solely responsible for the app, for any support, and for handling any complaints or refund requests about it.

Your use of the dApp Store itself is governed by Solana Mobile's own terms.

## 12. Limitation of liability

TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, NEITHER THE DEVELOPER AND CONTRIBUTORS OF SOLANA cbBTC NOR THE SOLANA MOBILE PARTIES SHALL BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL OR EXEMPLARY DAMAGES, INCLUDING WITHOUT LIMITATION LOST PROFITS, LOST DATA, LOST FUNDS OR LOSS OF GOODWILL, ARISING FROM OR RELATED TO:

- use of, or inability to use, the app
- market volatility, price impact, slippage or front-running of any transaction
- liquidation of a loan, oracle errors, interest-rate or parameter changes, or the inability to withdraw from a lending market
- failure, delay, expiry or loss of a Lightning swap, a missed refund or claim, or the conduct of any liquidity provider
- bugs, exploits, errors or interruptions in the app or in any third-party service or protocol
- mistaken or unauthorized transactions signed through your wallet
- loss, theft or compromise of your private keys, recovery phrase or device, or loss of locally stored app data
- changes to or discontinuation of third-party services (RPC providers, Jupiter, Kamino, Atomiq, Coinbase cbBTC, Circle USDC, etc.)

You assume **sole responsibility** for your use of the app and for all transactions you authorize. Where the law does not allow a full exclusion of liability, liability is limited to the amount you paid for the app, which is zero.

Nothing in these Terms excludes or limits liability for intentional misconduct or gross negligence, for death or personal injury caused by negligence, or any other liability that cannot be excluded or limited under applicable law.

## 13. Indemnification

To the extent permitted by law, you agree to indemnify and hold harmless the developer, the contributors and the Solana Mobile Parties from any claims, losses or costs arising from your breach of these Terms, your violation of any law, or your misuse of the app.

## 14. Refunds

The app is free, so there is nothing to refund for the app itself. On-chain transactions and Lightning payments are irreversible, and we cannot refund, reverse or recover them. A failed Lightning swap is refunded on-chain by the Atomiq escrow program only after its timeout and after you sign the refund in the app. Third-party and network fees are not refundable by us. Questions or complaints about the app go to the contact in section 19.

## 15. Termination

You may stop using the app at any time by disconnecting your wallet and uninstalling it. Your license under section 2 ends automatically if you breach these Terms. We may stop developing, updating or distributing the app at any time. Because the app is non-custodial, your assets stay in your wallet and Kamino positions can be managed with other compatible tools. Unfinished Lightning swaps can be refunded or claimed only from this app's local data, so finish them before you uninstall.

## 16. Intellectual property and open source

The app's source code is released under the [MIT License](https://github.com/dhryoo/solana-cbbtc/blob/main/LICENSE). You may inspect, fork, modify and redistribute it under the terms of that license.

Third-party trademarks (Solana, Solana Mobile, Seeker, Coinbase, cbBTC, Circle, USDC, Jupiter, Kamino, Atomiq, etc.) are the property of their respective owners. The app uses these names for descriptive purposes only, and this does not imply endorsement.

## 17. Changes to these Terms

Material changes will be published with a new release of the app and in the open-source repository, and the "Effective date" and "Version" at the top will be updated. Continued use of the app after a change means you accept the revised Terms.

## 18. Governing law and general terms

These Terms are governed by the laws of the Republic of Korea, without regard to conflict-of-laws principles. Any dispute arising from or related to the app or these Terms shall be subject to the exclusive jurisdiction of the courts located in Seoul, Republic of Korea, except where mandatory consumer-protection laws of your jurisdiction require otherwise.

If any provision of these Terms is found unenforceable, the rest remains in effect. These Terms, together with the [Privacy Policy](/privacy-policy) and the MIT License for the source code, are the entire agreement between you and the developer about the app.

## 19. Contact

For questions, support or complaints about the app or these Terms, contact the developer (dhryoo):

- Email: <idfeelme@gmail.com>
- Issues: <https://github.com/dhryoo/solana-cbbtc/issues>
- Repository: <https://github.com/dhryoo/solana-cbbtc>

---

_See also: [Privacy Policy](/privacy-policy)._

_Solana cbBTC (`com.seekerbtcfi.app`) is released under the MIT License. See the project repository for the full license text._
