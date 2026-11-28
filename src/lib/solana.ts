import {
  Connection,
  Keypair,
  PublicKey,
  Transaction,
  TransactionInstruction,
  sendAndConfirmTransaction,
} from "@solana/web3.js";
import {
  getOrCreateAssociatedTokenAccount,
  createTransferInstruction,
} from "@solana/spl-token";
import bs58 from "bs58";

export const MEMO_PROGRAM_ID = new PublicKey(
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"
);

export const TUSDC_DECIMALS = 6;

export function getRpcUrl(): string {
  return process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://api.devnet.solana.com";
}

export function getConnection(): Connection {
  return new Connection(getRpcUrl(), "confirmed");
}

export function getEscrowKeypair(): Keypair {
  const raw = process.env.ESCROW_SECRET_KEY?.trim();
  if (!raw) {
    throw new Error(
      "ESCROW_SECRET_KEY tanımlı değil. Lütfen `npm run setup` çalıştırıp .env.local dosyasını güncelleyin."
    );
  }
  if (raw.startsWith("[")) {
    return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(raw)));
  }
  return Keypair.fromSecretKey(bs58.decode(raw));
}

export function getTusdcMint(): PublicKey {
  const raw = process.env.NEXT_PUBLIC_TUSDC_MINT?.trim();
  if (!raw) {
    throw new Error(
      "NEXT_PUBLIC_TUSDC_MINT tanımlı değil. Lütfen `npm run setup` çalıştırın."
    );
  }
  return new PublicKey(raw);
}

export function explorerTxUrl(signature: string): string {
  return `https://explorer.solana.com/tx/${signature}?cluster=devnet`;
}

export async function sendMemoSeal(payload: {
  kind: string;
  leaseId: string;
  sha256: string;
}): Promise<string> {
  const connection = getConnection();
  const escrow = getEscrowKeypair();
  const memoText = JSON.stringify({
    app: "KiraciKalkani",
    kind: payload.kind,
    leaseId: payload.leaseId,
    sha256: payload.sha256,
    ts: new Date().toISOString(),
  });

  const ix = new TransactionInstruction({
    keys: [{ pubkey: escrow.publicKey, isSigner: true, isWritable: false }],
    programId: MEMO_PROGRAM_ID,
    data: Buffer.from(memoText, "utf8"),
  });

  const tx = new Transaction().add(ix);
  const sig = await sendAndConfirmTransaction(connection, tx, [escrow], {
    commitment: "confirmed",
  });
  return sig;
}

export async function transferFromEscrow(
  recipientAddress: string,
  amountTusdc: number
): Promise<string> {
  if (amountTusdc <= 0) {
    throw new Error("Transfer tutarı 0'dan büyük olmalıdır.");
  }
  const connection = getConnection();
  const escrow = getEscrowKeypair();
  const mint = getTusdcMint();
  const recipient = new PublicKey(recipientAddress);

  const sourceAta = await getOrCreateAssociatedTokenAccount(
    connection,
    escrow,
    mint,
    escrow.publicKey
  );
  const destAta = await getOrCreateAssociatedTokenAccount(
    connection,
    escrow,
    mint,
    recipient
  );

  const rawAmount = BigInt(Math.round(amountTusdc * 10 ** TUSDC_DECIMALS));
  const ix = createTransferInstruction(
    sourceAta.address,
    destAta.address,
    escrow.publicKey,
    rawAmount
  );

  const tx = new Transaction().add(ix);
  return sendAndConfirmTransaction(connection, tx, [escrow], {
    commitment: "confirmed",
  });
}
