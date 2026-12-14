export type BillingStatus = "active" | "stopped" | "internal";
export interface ContractRow {
  clinicRaw: string;
  clinicCanonical: string;
  month: string;
  product: string;
  count: number | null;
  vendor: string;
  stopped: boolean;
  internal?: boolean;
}
export interface ClinicContract {
  clinicRaw: string;
  clinicCanonical: string;
  items: {
    product: string;
    count: number | null;
    vendor: string;
    stopped: boolean;
  }[];
}
export interface BillingRoster {
  month: string;
  clinics: ClinicContract[];
  productTotals: Record<string, number>;
  activeClinicCount: number;
  stoppedItemCount: number;
}
export interface ContractCheckLine {
  label: string;
  fromProducts: string[];
  vendor: string;
  contracted: number;
  executed: number;
  status: "met" | "short" | "over";
  shortBy: number;
}
export interface ContractPlaceCheck {
  contracted: boolean;
  keywords: {
    keyword: string;
    rankBest: number | null;
    rankLast: number | null;
  }[];
}
export interface ContractUnlinked {
  product: string;
  contracted: number | null;
  reason: string;
  internal?: boolean;
}
export interface ContractCheck {
  clinicCanonical: string;
  clinicDisplay: string;
  period: {
    from: string;
    to: string;
  };
  comparable: ContractCheckLine[];
  place: ContractPlaceCheck | null;
  unlinked: ContractUnlinked[];
  summary: {
    met: number;
    short: number;
    comparableCount: number;
    unlinkedCount: number;
  };
  hasContract: boolean;
  monthly: {
    month: string;
    lines: {
      label: string;
      contracted: number;
      executed: number | null;
      status: "met" | "short" | "over" | null;
      comparable: boolean;
      unlinked?: boolean;
    }[];
  }[];
}
