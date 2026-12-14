export interface BookingInflowStat {
  bucket: string;
  count: number;
}
export interface BookingProductStat {
  name: string;
  count: number;
}
export interface BookingMonth {
  month: string;
  requests: number;
  visited: number;
  cancelled: number;
  confirmed: number;
  inflow: BookingInflowStat[];
  products: BookingProductStat[];
  cancelReasons?: BookingProductStat[];
}
export interface BookingDataset {
  clinicName: string;
  months: BookingMonth[];
  range: {
    from: string;
    to: string;
  };
}
export interface BookingMetrics {
  currentMonth: string;
  previousMonth: string;
  curr: BookingMonth | null;
  prev: BookingMonth | null;
  allMonths: BookingMonth[];
  completionRateCurr: number;
  completionRatePrev: number;
  cancelRateCurr: number;
  cancelRatePrev: number;
}
export interface BookingReport {
  dataset: BookingDataset;
  metrics: BookingMetrics;
  warnings: string[];
  generatedAt: string;
}
