import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { Connection, Keypair, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { createMint, getOrCreateAssociatedTokenAccount, mintTo } from "@solana/spl-token";
import bs58 from "bs58";

const ENV_PATH = path.resolve(process.cwd(), ".env");
dotenv.config({ path: ENV_PATH });

const DECIMALS = 6;
const MIN_SOL = 0.05;
const RPC_URL = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://api.devnet.solana.com";

function upsertEnvVar(key: string, value: string): void {
  let content = "";
  if (fs.existsSync(ENV_PATH)) {
    content = fs.readFileSync(ENV_PATH, "utf8");
  } else {
    const examplePath = path.resolve(process.cwd(), ".env.example");
    if (fs.existsSync(examplePath)) {
      content = fs.readFileSync(examplePath, "utf8");
    }
  }

  const regex = new RegExp(`^${key}=.*$`, "m");
  if (regex.test(content)) {
    content = content.replace(regex, `${key}=${value}`);
  } else {
    const sep = content.length > 0 && !content.endsWith("\n") ? "\n" : "";
    content += `${sep}${key}=${value}\n`;
  }
  fs.writeFileSync(ENV_PATH, content, "utf8");
  process.env[key] = value;
}

function parseEscrowKeypair(raw: string): Keypair {
  if (raw.startsWith("[")) {
    return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(raw)));
  }
  return Keypair.fromSecretKey(bs58.decode(raw));
}

function loadOrCreateEscrow(): Keypair {
  const raw = process.env.ESCROW_SECRET_KEY?.trim();
  if (raw) {
    const keypair = parseEscrowKeypair(raw);
    console.log(`Mevcut escrow kullanılıyor: ${keypair.publicKey.toBase58()}`);
    return keypair;
  }

  const keypair = Keypair.generate();
  upsertEnvVar("ESCROW_SECRET_KEY", bs58.encode(keypair.secretKey));
  console.log(`Yeni escrow üretildi ve .env'ye kaydedildi: ${keypair.publicKey.toBase58()}`);
  return keypair;
}

async function main() {
  const targetWalletArg = process.argv[2];
  const amountArg = Number(process.argv[3] || "10000");

  const escrow = loadOrCreateEscrow();
  const connection = new Connection(RPC_URL, "confirmed");

  const balance = await connection.getBalance(escrow.publicKey);
  const solBalance = balance / LAMPORTS_PER_SOL;
  console.log(`RPC: ${RPC_URL} | Escrow SOL bakiyesi: ${solBalance} SOL`);

  if (solBalance < MIN_SOL) {
    console.log(
      `Escrow adresine SOL gönderin: ${escrow.publicKey.toBase58()}. Sonra aynı komutu tekrar çalıştırın.`
    );
    process.exit(0);
  }

  let mintPubkey: PublicKey;
  const existingMint = process.env.NEXT_PUBLIC_TUSDC_MINT?.trim();
  if (existingMint) {
    mintPubkey = new PublicKey(existingMint);
    console.log(`Mevcut tUSDC Mint kullanılıyor: ${mintPubkey.toBase58()}`);
  } else {
    console.log("Yeni tUSDC Mint oluşturuluyor (6 decimals)...");
    mintPubkey = await createMint(connection, escrow, escrow.publicKey, null, DECIMALS);
    upsertEnvVar("NEXT_PUBLIC_TUSDC_MINT", mintPubkey.toBase58());
    console.log(`tUSDC Mint oluşturuldu ve .env'ye kaydedildi: ${mintPubkey.toBase58()}`);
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
}

main().catch((err) => {
  console.error("Setup hatası:", err);
  process.exit(1);
});
