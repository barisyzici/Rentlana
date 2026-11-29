# Rentlana

**Rentlana helps young tenants and landlords in Türkiye settle rental deposit disputes with timestamped on-chain evidence and an AI damage report.**

> Prototype on Solana **devnet**. Escrow is a **custodial demo** (see "What is real vs. mocked").

- [Link](https://rentlana.vercel.app/) 

## Problem

In Türkiye, deposit refunds are a common source of disputes between tenants and landlords: the landlord says "there is damage", the tenant says "there wasn't", and neither side has evidence from move-in. Our first user is a young tenant renting a flat, and the landlord on the other side of that contract.

## What it does

1. Create a lease; the deposit cap check (max 3x monthly rent, TBK art. 342) runs for residential leases.
2. An AI drafts a Turkish rental contract. Both parties sign with their wallets (`signMessage`); the contract hash is sealed on-chain via the Memo program.
3. The tenant pays the deposit (test token tUSDC) into a demo escrow, then monthly rent.
4. Move-in photos are hashed together and sealed on-chain. At move-out, new photos are uploaded and an AI compares both sets and produces a damage report with a suggested deduction (capped at the deposit).
5. Both parties accept or reject. Accept: the deposit is split automatically. Reject: a simulated 3-arbitrator majority vote decides.
6. A proof page (`/kanit`) lists every event with Solana Explorer links.

## What works today vs. roadmap

**Works today (devnet):** lease creation, AI contract draft, wallet signatures, Memo seals, tUSDC deposit and rent transfers, photo hashing, AI damage report, settlement split, proof timeline. Only the residential category is enabled.

**Roadmap:** custom Anchor escrow program (non-custodial), real arbitration, vehicle / dress / equipment rentals (code paths exist but are disabled), licensed payment integration for Türkiye.

## What is real vs. mocked

| Component | Status |
|---|---|
| Contract / photo / settlement hashes sealed via Memo | Real, on devnet |
| tUSDC deposit and rent transfers (SPL token) | Real, on devnet |
| Escrow | **Custodial demo**: a server-held keypair, not an on-chain program |
| Arbitration | **Simulated** (3 demo arbitrators) |
| AI contract and damage report | Real LLM call; **falls back to a mock response** if the API fails |
| Data storage | Local JSON file (`data/lease.json`) in development; private Vercel Blob in production |
| Rent payment | Demo only. Under Turkish law, residential rent must be paid via bank/PTT; Rentlana is an evidence and automation layer, not legal advice |

There is **no custom on-chain program** in this repo yet.

## Why Solana

Cheap, fast transactions make it practical to seal every key event (contract, move-in photos, settlement) on-chain, and to settle in a stablecoin. The Solana Explorer gives both parties a neutral, verifiable timeline.

## Architecture

```mermaid
flowchart LR
  T[Tenant wallet] --> W[Next.js app]
  L[Landlord wallet] --> W
  W --> AI[LLM API: contract + damage report]
  W --> S[Server: local JSON / private Vercel Blob + escrow keypair]
  W -->|Memo hash seals| SOL[(Solana devnet)]
  S -->|tUSDC split| SOL
```

## Tech

Next.js (App Router), TypeScript, Tailwind, Solana wallet adapter (Phantom), @solana/web3.js, @solana/spl-token, Memo program, an OpenAI-compatible LLM API (Gemini).

## Run locally

```bash
git clone [REPO_URL]
cd Rentlana
npm install --legacy-peer-deps
cp .env.example .env        # fill AI_* values (optional; mock is used if empty)
npm run setup -- <TENANT_WALLET>   # creates escrow + tUSDC mint (send devnet SOL to the escrow when asked, then re-run)
npm run dev
```

Phantom must be set to **Devnet**. Use two browser profiles for landlord and tenant.

## Deploy to Vercel

Lease data is stored in a private Vercel Blob in production; the deployment filesystem is not writable or persistent. In the Vercel project, create a **private** Blob store and connect it to the project. Make sure `BLOB_READ_WRITE_TOKEN` or the project's Vercel OIDC credentials are available to the production environment, then redeploy. Local development continues to use `data/lease.json` unless Blob credentials are configured.

The existing local `data/lease.json` is not automatically copied to Blob; create a new lease after deploying or migrate it separately.

## Links

- Demo video: [VIDEO_URL]
- tUSDC mint (devnet): [MINT_ADDRESS]
- Example transactions: [EXPLORER_TX_LINKS: contract seal, deposit, settlement]
- Program ID: none (Memo program `MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr` and SPL Token program are used)

## Team

[Name 1], [Name 2]

## Notes

Built with AI coding assistance (Antigravity). [Confirm: all code was written during the hackathon.] No secrets are committed; see `.env.example`.
