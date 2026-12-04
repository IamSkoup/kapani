# Kapani AI — integration into the existing Kapani wallet

KapaniGPT uses the existing Kapani Supabase project `npivvwwkdnbeqmjcwrke`. The original integration is in `supabase/023_kapani_ai_subscriptions.sql`. Apply `supabase/024_kapani_ai_plus_pro_max.sql` after 023 in the Supabase SQL Editor.

Migration 024 only replaces the two authenticated AI subscription RPCs. It does not change ordinary Kapani subscriptions, accounts, wallet balances, or notification settings. The purchase function checks the verified account, debits the authoritative wallet through `kp_v8_money`, records an idempotent receipt, and sends a standard Kapani system notification with the subscription name, amount spent, and remaining balance.

The three current tiers are:
- **Kapani AI plus:** 499 fictional Kapani rubles for 7 days.
- **Kapani AI pro:** 1,299 fictional Kapani rubles for 7 days.
- **Kapani AI max:** 2,999 fictional Kapani rubles for 7 days.

There is no automatic renewal. Buying the same active tier extends its expiry by seven days. Existing `ultra` subscriptions are preserved and reported as `pro`; existing `prime` subscriptions are preserved and reported as `max`. Old operation receipts remain available for safe retries.

The notification appears through Kapani's existing in-site notification listener. Closed-tab push delivery continues to depend on the separately configured existing push service and the user's browser notification permission.

KapaniGPT asks for a Kapani nickname/e-mail and password at checkout because it is hosted on a different origin and cannot read the main site's login session. Credentials are sent to the same-origin KapaniGPT login endpoint, which forwards them to Supabase Auth. The access token stays in memory only while the checkout is open; it is not written to localStorage or sessionStorage. Kapani's authenticated RPC remains the only component that can debit the wallet.
