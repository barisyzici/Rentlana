export type Role = "landlord" | "tenant";
export type LeaseCategory = "konut" | "arac" | "gelinlik" | "ekipman";

export interface TimelineEvent {
  id: string;
  type:
    | "LEASE_CREATED"
    | "CONTRACT_DRAFTED"
    | "CONTRACT_SIGNED"
    | "CONTRACT_SEALED"
    | "DEPOSIT_PAID"
    | "RENT_PAID"
    | "MOVE_IN_SEALED"
    | "MOVE_OUT_REPORTED"
    | "SETTLEMENT_ACCEPTED"
    | "ARBITRATION_VOTED"
    | "DEPOSIT_SETTLED";
  title: string;
  description: string;
  timestamp: string;
  txSignature?: string;
  hash?: string;
  actor?: string;
}

export interface RentPayment {
  month: number;
  amount: number;
  txSignature: string;
  bankReceiptNo?: string;
  paidAt: string;
}

export interface PhotoItem {
  name: string;
  room: string;
  dataUrl: string;
  sha256: string;
}

export interface DamageItem {
  room: string;
  finding: string;
  severity: "low" | "medium" | "high";
  suggestedDeductionPercent: number;
}

export interface DamageReport {
  items: DamageItem[];
  summary: string;
  totalSuggestedPercent: number;
  cappedDeductionAmount: number;
  generatedAt: string;
  isMock?: boolean;
}

export interface ArbitratorVote {
  arbitratorId: string;
  label: string;
  decision: "approve_report" | "full_refund";
  votedAt: string;
}

export interface LeaseData {
  id: string;
  category?: LeaseCategory;
  address: string;
  landlordWallet: string;
  tenantWallet: string;
  monthlyRent: number;
  deposit: number;
  months: number;
  currentMonth: number;
  createdAt: string;

  contractText?: string;
  contractHash?: string;
  landlordSignature?: string;
  tenantSignature?: string;
  contractSealTx?: string;

  depositPaid: boolean;
  depositTx?: string;

  rentPayments: RentPayment[];

  moveInPhotos: PhotoItem[];
  moveInHash?: string;
  moveInSealTx?: string;

  moveOutPhotos: PhotoItem[];
  damageReport?: DamageReport;

  settlement: {
    landlordChoice?: "accept" | "reject";
    tenantChoice?: "accept" | "reject";
    arbitratorVotes: ArbitratorVote[];
    settled: boolean;
    settlementError?: string;
    pendingLandlordPayout?: number;
    pendingTenantRefund?: number;
    pendingReason?: string;
    landlordPreBalance?: number;
    tenantPreBalance?: number;
    landlordPayout?: number;
    tenantRefund?: number;
    settlementHash?: string;
    settlementTx?: string;
    landlordPayoutTx?: string;
    tenantRefundTx?: string;
  };

  events: TimelineEvent[];
}
