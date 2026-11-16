---
title: Privacy Policy
---

# Privacy Policy — Solana cbBTC

**Effective date**: 2026-11-16
**Version**: 0.5.9 (applies to app version 0.5.9, versionCode 32, and later until this page is updated)
**Previous version**: 0.1.0 (2026-05-14)

This document describes the data practices of the **Solana cbBTC** mobile application ("the app", "we", "us"), Android package `com.seekerbtcfi.app`, published on the Solana Mobile dApp Store.

The app is developed and published by an independent open-source developer (GitHub: [dhryoo](https://github.com/dhryoo)). There is no company, no account system and no backend that receives your data. See [§12 Contact](#12-contact).

You can open this policy at any time from **Settings → Legal → Privacy Policy** in the app, and at <https://dhryoo.cloud/privacy-policy>.

## TL;DR

- **The developer does not collect data through the app.** No accounts, no email sign-up, no analytics, no telemetry or crash reporting of our own, no advertising IDs, no usage tracking, and no developer-run API server. The developer only receives emails you choose to send and short-lived web-server logs (see [§1](#1-data-we-collect)). The QR scanner's bundled Google ML Kit may send its own diagnostics to Google ([§4](#4-device-permissions)).
- **The app does talk to third parties.** To show balances, swap, lend, borrow, use Lightning and check for updates, the app contacts outside services directly from your phone. Those services see your **IP address**, and many of them also see your **public wallet address**. They are all listed in [§3](#3-network-requests).
- Some of these requests happen **automatically** (for example balance reads after your wallet connects, the update check on launch, and Lightning setup when you open the Lightning tab). The full list is below.
- Your private keys never leave your wallet (Seed Vault or another Mobile Wallet Adapter wallet). The app never sees them.
- Preferences and session state are stored **only on your device**, are excluded from Google Drive backup, and are deleted when you uninstall the app.
- We do not sell, rent or share any data.
- Open-source under the MIT license, so you can audit every data path yourself.

---

## 1. Data we collect

**The developer does not collect data through the app.** The app has no analytics, telemetry or crash-reporting code of its own, and it does not send your data to a server run by the developer.

The developer receives only:

- **Emails you choose to send** with the feedback button ([§3.7](#37-links-you-tap-opened-in-your-browser)): your email address and what you write. They are kept only as long as needed to answer and follow up.
- **Web-server access logs** on the developer's web server, which hosts `https://dhryoo.cloud` (the app's wallet identity domain) and `https://seeker-btcfi.app` (these documents): IP address, time, requested page and user agent, when your wallet fetches the app icon ([§3.6](#36-wallet-identity-domain-dhryoocloud)) or when you open these pages. The logs are deleted automatically after about 10 days and are not used to identify or track anyone.

This does **not** mean "nothing leaves your device". A blockchain wallet app has to talk to blockchain nodes and other services to work. Those third parties receive data directly from your phone. [§2](#2-what-leaves-your-device-summary) summarises what they receive, and [§3](#3-network-requests) gives the details.

## 2. What leaves your device (summary)

Every network request from your phone exposes your **IP address** to the server it reaches. In addition:

| Recipient                                                                                                | What it receives besides your IP                                                              | When                                                                |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Solana RPC providers (Helius; fallback PublicNode, dRPC)                                                 | Your public wallet address, the accounts being read, and every signed transaction you approve | Automatically once a wallet is connected, and whenever you transact |
| Jupiter Swap API                                                                                         | Token pair, amount, slippage; your public wallet address when you confirm a swap              | While you type an amount on the Swap screen, and on confirm         |
| Atomiq Lightning liquidity providers (LPs)                                                               | Your public wallet address, the token, the amount, and the Lightning invoice or address       | When you request a Lightning quote or invoice                       |
| Atomiq setup services (GitHub registry, LP nodes, gethopa node, Nostr relays, price APIs, mempool.space) | No wallet data for most of them; see [§3.4](#34-lightning-network-via-atomiq-experimental)    | Automatically when you open the Lightning tab                       |
| The recipient's domain for a Lightning address / LNURL                                                   | The amount you want to pay                                                                    | When you pay to a lightning address or LNURL                        |
| GitHub API                                                                                               | Nothing besides your IP and app user agent                                                    | Automatically each time the app starts while online                 |
| Websites you open from the app (Solscan, Jupiter, Kamino, Atomiq, GitHub)                                | Whatever the link contains, e.g. a transaction signature or your wallet address               | Only when you tap a link                                            |

Your public wallet address and your transactions are already public on the Solana blockchain. The new information a third party learns is the **link between that address and your IP address**. If that matters to you, consider using a VPN.

## 3. Network requests

### 3.1 Solana RPC

- **Primary endpoint**: Helius (`https://mainnet.helius-rpc.com`), set when the release build is made. `https://api.mainnet-beta.solana.com` is only used by builds that do not set a provider, which is not the case for the published app.
- **Fallback endpoints**: if the primary provider is rate-limited (HTTP 429), fails (5xx) or cannot be reached, the same request is retried against `https://solana-rpc.publicnode.com` (PublicNode / Allnodes) and then `https://solana.drpc.org` (dRPC).
- **What it is used for**:
    - reading your SOL, cbBTC, USDC, SKR and other token balances;
    - reading your transaction history (recent signatures for your address, and details for up to 25 transactions);
    - checking whether your wallet holds a Seeker Genesis Token;
    - reading Kamino lending markets and your Kamino position (see [§3.3](#33-kamino-lending-earn-tab));
    - submitting signed transactions you have approved in your wallet.
- **Automatic**: these reads start **without any further action** as soon as a wallet is connected (including when a saved session is restored at app launch), and they repeat when the app returns to the foreground.
- **Information sent**: your public wallet address, the public accounts being read, signed transaction bytes, and your IP address.
- **Provider's privacy policy**: governed by the RPC operator (Helius, PublicNode or dRPC). See [§9](#9-third-party-services-and-their-policies).

### 3.2 Jupiter Swap API

- **Endpoint**: `https://lite-api.jup.ag`
- **Purpose**: fetch swap quotes and build swap transactions.
- **Quotes**: as you type an amount on the Swap screen (after a short pause, before you confirm anything), the app requests a quote with the input/output token mint addresses, the amount, your slippage tolerance and the swap mode. No wallet address is sent with a quote.
- **Swap**: when you confirm a swap, the app sends the chosen quote, your public wallet address and transaction settings (SOL wrapping, compute limit, priority fee) so Jupiter can build the transaction. You then sign it in your wallet.
- Lightning payments from cbBTC also use a Jupiter swap first (cbBTC → USDC), with the same data.
- **Provider's privacy policy**: see jup.ag.

### 3.3 Kamino lending (Earn tab)

- The Earn tab lets you supply and withdraw cbBTC and borrow and repay USDC on the **Kamino Lend** protocol.
- The app talks to Kamino **only through the Solana blockchain**. It reads Kamino market data and your position (an account derived from your wallet address) through the Solana RPC provider in [§3.1](#31-solana-rpc), and sends your signed supply, withdraw, borrow and repay transactions the same way.
- The app makes **no** requests to Kamino's servers; it only reads and writes Kamino's on-chain accounts through the Solana RPC in [§3.1](#31-solana-rpc). Your on-chain Kamino position is public, like any Solana account.
- Accepting the borrowing disclaimer is remembered on your device only (see [§5](#5-data-stored-locally-on-your-device)).

### 3.4 Lightning Network via Atomiq (experimental)

The Lightning tab lets you pay and receive Lightning payments using Atomiq swaps (HTLC escrow on Solana). It is experimental and capped at 100,000 sats per payment.

**What happens automatically when you open the Lightning tab** (with a wallet connected and the device online), with no further action from you:

- **LP registry**: the app downloads the list of Atomiq liquidity providers from GitHub (`https://raw.githubusercontent.com/adambor/SolLightning-registry/...`). If that fails, it uses built-in nodes at `*.nodes.atomiq.exchange`. GitHub and these nodes see your IP address.
- **Liquidity provider information**: the Atomiq SDK contacts the LPs in that registry and its default intermediary `https://node3.gethopa.com:34100` to get their terms.
- **Nostr relays**: the SDK opens WebSocket connections to the public Nostr relays `wss://relay.damus.io`, `wss://nostr.einundzwanzig.space`, `wss://relay01.lnfi.network`, `wss://relay.puresignal.news`, `wss://relay.fountain.fm` and `wss://sendit.nosflare.com`. The relays see your IP address. For some receive swaps (auto-claim), the SDK may publish swap data to these relays so that third-party "watchtowers" can complete the swap for you.
- **Price checks**: to check that an LP's quote is fair, the SDK fetches BTC, SOL and USDC prices from `api.binance.com`, `www.okx.com`, `api.coingecko.com`, `api.coinpaprika.com` and `api.kraken.com`. Only the token pairs are requested. No wallet data is sent.
- **Bitcoin / Lightning data**: the SDK is configured to use `mempool.space` (and its mirrors `mempool.fra`, `mempool.va1`, `mempool.tk7`) as its Bitcoin and Lightning data source. It may contact these during swap processing, which exposes your IP address and possibly payment hashes.
- **Refund check**: the app checks your stored swaps for any that can be refunded, using the Solana RPC.

**What happens only when you act:**

- **Paying**: when you request a quote, the Atomiq LPs receive the source token (USDC, SOL, or USDC from a cbBTC pre-swap), your public wallet address, the Lightning invoice (BOLT11) or lightning address / LNURL, and the amount in sats. The LP pays the invoice on your behalf after you lock funds in the on-chain escrow.
- **Lightning address / LNURL**: if you pay to an address like `name@domain`, the SDK contacts **that domain** (chosen by you, operated by the recipient or their provider) to get an invoice. That server sees your IP address and the requested amount.
- **Receiving**: when you create an invoice, the LP receives the amount and your destination Solana wallet address, and issues the Lightning invoice.
- Each commit, claim and refund is a transaction that you sign in your wallet and that is sent through the Solana RPC.

Atomiq liquidity providers are independent operators listed in a public registry; some may be run by Atomiq, others by third parties. None is operated by the developer.

### 3.5 Update check (GitHub)

- **Endpoint**: `https://api.github.com/repos/dhryoo/solana-cbbtc/releases/latest`
- **When**: automatically each time the app starts while the device is online (not repeated within the same session for about one hour). There is currently no setting to turn it off.
- **Information sent**: no wallet data. GitHub sees your IP address and the request's user agent.
- **Purpose**: to tell you when a newer version is available. If you choose to ignore a version, that choice is stored only on your device.

### 3.6 Wallet identity domain (dhryoo.cloud)

When the app connects to your wallet, it gives the wallet its public identity: the name "Solana cbBTC", the URL `https://dhryoo.cloud` and an icon. Your wallet (for example Seed Vault) may then fetch `https://dhryoo.cloud/icon.png` and the domain's verification file (`/.well-known/assetlinks.json`) to show the app name and check the app.

That request is made by **your wallet**, not by the app, and it does not include your wallet address. `dhryoo.cloud` is served by the developer's web server, which keeps standard access logs (IP address, time, requested file, user agent) for about 10 days, as described in [§1](#1-data-we-collect).

### 3.7 Links you tap (opened in your browser)

The following open in your external browser or another app **only when you tap them**. The site you open then follows its own privacy policy.

- **Solscan** (`https://solscan.io`): transaction links (`/tx/<signature>`) from the Swap, Earn, Lightning and History screens and from notifications. The wallet card also links to your account page (`/account/<your wallet address>`), which sends your **wallet address** to Solscan.
- **Guides**: `https://jup.ag`, `https://app.kamino.finance`, `https://atomiq.exchange`.
- **GitHub**: the project repository and its Issues page (from guides and About), and the release page from the update dialog.
- **Legal pages**: Settings → Legal opens this Privacy Policy and the Terms of Use on `https://dhryoo.cloud` in your browser.
- **dApp Store**: the update dialog can open the app's listing in the Solana dApp Store (`solanadappstore://details?id=com.seekerbtcfi.app`).
- **Feedback email**: the feedback button in Settings opens your email app with the maintainer's address and a pre-filled app version and Android API level. Nothing is sent unless you send the email yourself, and then the developer receives your email address and whatever you write.

## 4. Device permissions

The Android package declares the permissions below. Some are added automatically by libraries the app uses and are **never used** by the app.

| Permission                                                                       | Why                                                                     | Used?                                                                                                                  |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `INTERNET`                                                                       | All network requests in [§3](#3-network-requests)                       | Yes                                                                                                                    |
| `ACCESS_NETWORK_STATE`, `ACCESS_WIFI_STATE`                                      | Detect whether you are offline to show an offline banner                | Yes, on device only                                                                                                    |
| `CAMERA`                                                                         | Scan QR codes of Lightning invoices and addresses                       | Only when you tap the scan button. Asked at that moment. No photos or video are taken or stored                        |
| `USE_BIOMETRIC`, `USE_FINGERPRINT`                                               | Optional App Lock (fingerprint, face or device PIN)                     | Only if you turn on App Lock. Android only tells the app "success" or "failure"; the app never receives biometric data |
| `POST_NOTIFICATIONS`                                                             | Local "swap completed" notifications                                    | Only if you turn on notifications. Asked at that moment                                                                |
| `VIBRATE`                                                                        | Haptic feedback                                                         | Yes, on device only                                                                                                    |
| `RECEIVE_BOOT_COMPLETED`, `WAKE_LOCK`                                            | Added by the notification library so scheduled local notifications work | Library-managed                                                                                                        |
| App badge permissions (`READ_APP_BADGE` and launcher-specific badge permissions) | Added by the notification library                                       | **Not used** (badges are turned off)                                                                                   |
| `com.google.android.c2dm.permission.RECEIVE`                                     | Added by the notification library for Firebase Cloud Messaging push     | **Not used**. Firebase is not configured and the app never requests a push token                                       |
| `com.google.android.finsky.permission.BIND_GET_INSTALL_REFERRER_SERVICE`         | Added by a library dependency (install referrer)                        | **Not used**. The app never reads the install referrer                                                                 |

The app does not request location, contacts, microphone, storage, SMS or phone permissions.

**QR scanning and Google ML Kit**: QR codes are decoded on your device by Google ML Kit's barcode scanner, which is bundled with the camera library. Camera images are not sent anywhere by the app. Google states that ML Kit may send usage and diagnostic metrics to Google; this is governed by Google's terms and the developer does not receive that data.

**Clipboard**: the app writes to the clipboard only when you tap a copy button (your wallet address, a transaction signature, a Lightning invoice, or a payment preimage after a completed payment). It never reads the clipboard.

## 5. Data stored locally on your device

The app stores preferences and session state in Android's `AsyncStorage`, a database file inside the app's private storage. The app does not add its own encryption to this file; it is protected by Android's app sandbox and, where enabled, the device's own storage encryption.

| Key                                | Purpose                           | Contents                                                                                                                          |
| ---------------------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `wallet:authToken:v3`              | Mobile Wallet Adapter session     | Opaque token issued by your wallet (Seed Vault) — does not contain your private key                                               |
| `wallet:connectedAt`               | Session freshness                 | Time of your last wallet connection (used to detect sessions older than 12 hours)                                                 |
| `settings:language`                | Language preference               | "ko", "en", "vi" or "zh"                                                                                                          |
| `settings:themeMode`               | Theme preference                  | "system", "light", or "dark"                                                                                                      |
| `settings:notifications:enabled`   | Swap notification toggle          | "1" or "0"                                                                                                                        |
| `settings:appLock:enabled`         | App Lock toggle                   | On or off                                                                                                                         |
| `settings:update:ignoredVersion`   | Update check                      | The release version you chose to ignore                                                                                           |
| `lending:borrowConsent:given`      | Kamino borrowing disclaimer       | "1" once you have accepted it                                                                                                     |
| `atomiq-swaps-…`, `atomiq-chain-…` | Lightning swap state (Atomiq SDK) | Swap IDs, invoices, amounts, payment hashes, your wallet address, and the refund and claim data needed to finish or refund a swap |

Older keys `wallet:authToken` and `wallet:authToken:v2` from earlier versions are deleted automatically.

- **Transaction history** is read from the Solana RPC when you open the History screen and kept **in memory only**. It is not written to disk. The app has no address book.
- **No cloud backup**: Google Drive backup is turned off for this app (`allowBackup=false`), so this data is not uploaded to Google's backup service.
- **Lightning warning**: the Atomiq swap state is needed to claim or refund a Lightning swap that is still in progress. If you uninstall the app or clear its data while a swap is in progress, you may lose the ability to get those funds back. Finish or refund pending swaps first.

## 6. Notifications

If you enable swap completion notifications, the app:

- Requests OS-level notification permission at that moment
- Schedules **local-only** notifications using `expo-notifications`, only when a Jupiter swap succeeds (Earn and Lightning do not send notifications)
- Puts the transaction signature and a Solscan link in the notification
- **Does not** register a push token with any remote service (Firebase / FCM is not configured; see [§4](#4-device-permissions))
- **Does not** send notification data to a server

All notification data is generated and shown on your device. You can disable notifications anytime in Settings; this stops future notifications but does not change the OS permission (managed by Android).

## 7. Wallet integration

The app connects to wallets via the Solana **Mobile Wallet Adapter** protocol, which runs over local Android intents on your phone. The selected wallet (Seed Vault on Seeker, or any compatible wallet) holds your private keys; this app **never sees them**. Every transaction must be approved by you in the wallet.

Authorization tokens granted by the wallet are stored locally (see [§5](#5-data-stored-locally-on-your-device)) and can be revoked by disconnecting in the app or from the wallet itself. See [§3.6](#36-wallet-identity-domain-dhryoocloud) for what your wallet may fetch from the app's identity domain.

## 8. Your choices and deleting your data

There is **no account** to delete. The only data the developer may hold about you is described in [§1](#1-data-we-collect).

- **Disconnect** in the app to remove the wallet session token.
- **Clear app data** (Android Settings → Apps → Solana cbBTC → Storage) or **uninstall** the app to delete everything in [§5](#5-data-stored-locally-on-your-device). Finish or refund any pending Lightning swap first.
- **Avoid optional traffic**: do not open the Lightning tab if you do not want the Atomiq-related connections in [§3.4](#34-lightning-network-via-atomiq-experimental); keep notifications and App Lock off if you do not want them; revoke camera, notification or other permissions anytime in Android settings.
- **On-chain data** (your address, balances, transactions, Kamino positions) is public on the Solana blockchain and cannot be deleted by anyone, including the developer.
- **Third-party data**: data received by the services in [§9](#9-third-party-services-and-their-policies) (such as IP logs) is held by them. Contact them directly to exercise any rights you have under their policies and applicable law.

## 9. Third-party services and their policies

These are independent services that your device contacts directly to provide the features described above. Each is responsible for the data it receives under its own privacy policy. Where we could find a published policy, it is linked; for the others, see the operator's website.

- **Helius** (primary Solana RPC) — <https://www.helius.dev/privacy-policy>
- **PublicNode / Allnodes** (fallback RPC) — <https://www.publicnode.com/privacy>
- **dRPC** (fallback RPC) — <https://drpc.org/privacy-policy>
- **Jupiter** (swap API) — <https://jup.ag>
- **Kamino Finance** (on-chain lending protocol, reached only via the Solana RPC) — <https://kamino.com/privacy-policy>
- **Atomiq** and independent Atomiq liquidity providers, including `node3.gethopa.com` (Lightning swaps) — <https://atomiq.exchange>
- **Nostr relay operators**: relay.damus.io, nostr.einundzwanzig.space, relay01.lnfi.network, relay.puresignal.news, relay.fountain.fm, sendit.nosflare.com (public relays; no published policies found)
- **Price data**: [Binance](https://www.binance.com/en/privacy), [OKX](https://www.okx.com/help/privacy-policy-statement), [CoinGecko](https://www.coingecko.com/en/privacy), [CoinPaprika](https://coinpaprika.com/privacy-policy/), [Kraken](https://www.kraken.com/legal/privacy)
- **mempool.space** (Bitcoin / Lightning data) — <https://mempool.space/privacy-policy>
- **GitHub** (update check, LP registry, repository) — <https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement>
- **Google ML Kit** (on-device QR decoding) — <https://developers.google.com/ml-kit/terms>, <https://policies.google.com/privacy>
- **Solscan** (block explorer, on tap) — <https://solscan.io>
- **Your wallet** (Seed Vault or another Mobile Wallet Adapter wallet) — see your wallet's privacy policy
- **Coinbase** (cbBTC issuer) — <https://www.coinbase.com/legal/privacy>

## 10. Children

This app is not intended for users under 18 years of age. It executes real cryptocurrency transactions on Solana mainnet, including lending, borrowing and Lightning payments. The developer does not knowingly collect data from minors. If you believe a minor has sent us personal data (for example by feedback email), contact us and we will delete it.

## 11. Changes

Material changes to this policy will be reflected in a new release of the app and published in the open-source repository. The "Effective date" and "Version" at the top will be updated.

**Changes in 0.5.9** (from 0.1.0): added Kamino lending, Lightning (Atomiq), the update check, the wallet identity domain and web-server logs, device permissions, all third-party services and RPC fallbacks, the in-app link, and your rights; corrected the primary RPC provider, the local storage list and the description of local storage encryption.

## 12. Contact

This is an open-source project maintained by an independent developer. For privacy concerns, questions, or to report an issue:

- Repository: <https://github.com/dhryoo/solana-cbbtc>
- Issues: <https://github.com/dhryoo/solana-cbbtc/issues>
- Maintainer email: <idfeelme@gmail.com>

## 13. Controller and your rights

The person responsible for the limited personal data in [§1](#1-data-we-collect) (feedback emails and web-server logs) is the app's maintainer, reachable at <idfeelme@gmail.com>. You may ask to access, correct or delete that data by email, and we will respond within 30 days. Data held by third-party services ([§9](#9-third-party-services-and-their-policies)) must be requested from them.

---

_Solana cbBTC is released under the MIT License. See the project repository for the full license text._

_See also: [Terms of Use](/terms-of-use)._
