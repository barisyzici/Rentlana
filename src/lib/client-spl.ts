"use client";

import { Connection, PublicKey, Transaction } from "@solana/web3.js";
import {
  createAssociatedTokenAccountInstruction,
  createTransferInstruction,
  getAccount,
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
  const mint = new PublicKey(params.mintAddress);
  const recipient = new PublicKey(params.recipientAddress);

  const sourceAta = await getAssociatedTokenAddress(mint, params.sender);
  const destAta = await getAssociatedTokenAddress(mint, recipient);

  const tx = new Transaction();

  try {
    await getAccount(params.connection, destAta);
  } catch {
    tx.add(
      createAssociatedTokenAccountInstruction(
        params.sender,
        destAta,
        recipient,
        mint
      )
    );
  }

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
