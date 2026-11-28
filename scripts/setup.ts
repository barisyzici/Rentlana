import "dotenv/config";
import { Connection, Keypair, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { createMint, getOrCreateAssociatedTokenAccount, mintTo } from "@solana/spl-token";
import bs58 from "bs58";

const DECIMALS = 6;
const RPC_URL = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://api.devnet.solana.com";

function loadOrCreateEscrow(): { keypair: Keypair; isNew: boolean } {
  const raw = process.env.ESCROW_SECRET_KEY?.trim();
  if (!raw) {
    return { keypair: Keypair.generate(), isNew: true };
  }
  if (raw.startsWith("[")) {
    const arr = Uint8Array.from(JSON.parse(raw));
    return { keypair: Keypair.fromSecretKey(arr), isNew: false };
  }
  return { keypair: Keypair.fromSecretKey(bs58.decode(raw)), isNew: false };
}

async function main() {
  const targetWalletArg = process.argv[2];
  const amountArg = Number(process.argv[3] || "10000");

  const connection = new Connection(RPC_URL, "confirmed");
  const { keypair: escrow, isNew } = loadOrCreateEscrow();

  console.log("RPC:", RPC_URL);
  console.log("Escrow Public Key:", escrow.publicKey.toBase58());
  if (isNew) {
    console.log("Yeni escrow keypair üretildi.");
  }

  const balance = await connection.getBalance(escrow.publicKey);
  console.log("Mevcut Escrow SOL bakiyesi:", balance / LAMPORTS_PER_SOL, "SOL");

  if (balance < 0.5 * LAMPORTS_PER_SOL) {
    console.log("Devnet SOL airdrop isteniyor (1 SOL)...");
    try {
      const sig = await connection.requestAirdrop(escrow.publicKey, 1 * LAMPORTS_PER_SOL);
      await connection.confirmTransaction(sig, "confirmed");
      console.log("Airdrop başarılı:", sig);
    } catch (err) {
      console.warn(
        "Airdrop başarısız (Devnet faucet limiti olabilir). Lütfen https://faucet.solana.com üzerinden şu adrese SOL gönderin:",
        escrow.publicKey.toBase58()
      );
      console.warn("Detay:", err instanceof Error ? err.message : err);
    }
  }

  let mintPubkey: PublicKey;
  if (process.env.NEXT_PUBLIC_TUSDC_MINT?.trim()) {
    mintPubkey = new PublicKey(process.env.NEXT_PUBLIC_TUSDC_MINT.trim());
    console.log("Mevcut tUSDC Mint kullanılıyor:", mintPubkey.toBase58());
  } else {
    console.log("Yeni tUSDC Mint oluşturuluyor (6 decimals)...");
    mintPubkey = await createMint(connection, escrow, escrow.publicKey, null, DECIMALS);
    console.log("tUSDC Mint oluşturuldu:", mintPubkey.toBase58());
  }

  const recipient = targetWalletArg ? new PublicKey(targetWalletArg) : escrow.publicKey;
  console.log(`${amountArg} tUSDC mintleniyor -> ${recipient.toBase58()}...`);
  const ata = await getOrCreateAssociatedTokenAccount(connection, escrow, mintPubkey, recipient);
  const mintSig = await mintTo(
    connection,
    escrow,
    mintPubkey,
    ata.address,
    escrow,
    BigInt(Math.round(amountArg * 10 ** DECIMALS))
  );
  console.log("Mint tx:", mintSig);

  console.log("\n--- .env.local için değerler ---");
  console.log(`NEXT_PUBLIC_SOLANA_RPC_URL=${RPC_URL}`);
  console.log(`NEXT_PUBLIC_TUSDC_MINT=${mintPubkey.toBase58()}`);
  console.log(`ESCROW_SECRET_KEY=${bs58.encode(escrow.secretKey)}`);
}

main().catch((err) => {
  console.error("Setup hatası:", err);
  process.exit(1);
});
