"use client";

import { Connection, PublicKey, Transaction } from "@solana/web3.js";
import {
  createAssociatedTokenAccountIdempotentInstruction,
  createTransferInstruction,
  getAssociatedTokenAddress,
} from "@solana/spl-token";

const TUSDC_DECIMALS = 6;

export async function buildTusdcTransferTx(params: {
  connection: Connection;
  sender: PublicKey;
  recipientAddress: string;
  mintAddress: string;
  amountTusdc: number;
}): Promise<Transaction> {
  let mint: PublicKey;
  let recipient: PublicKey;
  try {
    mint = new PublicKey(params.mintAddress);
  } catch {
    throw new Error("Geçersiz tUSDC Mint adresi.");
  }
  try {
    recipient = new PublicKey(params.recipientAddress);
  } catch {
    throw new Error("Geçersiz alıcı Solana adresi. Lütfen geçerli bir Solana adresi girin.");
  }

  const sourceAta = await getAssociatedTokenAddress(mint, params.sender);
  const destAta = await getAssociatedTokenAddress(mint, recipient);

  const tx = new Transaction();

  tx.add(
    createAssociatedTokenAccountIdempotentInstruction(
      params.sender,
      sourceAta,
      params.sender,
      mint
    )
  );

  tx.add(
    createAssociatedTokenAccountIdempotentInstruction(
      params.sender,
      destAta,
      recipient,
      mint
    )
  );

  const rawAmount = BigInt(Math.round(params.amountTusdc * 10 ** TUSDC_DECIMALS));
  tx.add(
    createTransferInstruction(sourceAta, destAta, params.sender, rawAmount)
  );

  const { blockhash, lastValidBlockHeight } =
    await params.connection.getLatestBlockhash("confirmed");
  tx.recentBlockhash = blockhash;
  tx.lastValidBlockHeight = lastValidBlockHeight;
  tx.feePayer = params.sender;

  return tx;
}
