import type { BookingDataset, BookingMetrics } from "@/types/booking";
const rate = (a: number, b: number) => (b > 0 ? a / b : 0);
export function computeBookingMetrics(ds: BookingDataset): BookingMetrics {
  const ms = ds.months;
  const curr = ms.length ? ms[ms.length - 1] : null;
  const prev = ms.length >= 2 ? ms[ms.length - 2] : null;
  return {
    currentMonth: curr?.month ?? "",
    previousMonth: prev?.month ?? "",
    curr,
    prev,
    allMonths: ms,
    completionRateCurr: curr ? rate(curr.visited, curr.requests) : 0,
    completionRatePrev: prev ? rate(prev.visited, prev.requests) : 0,
    cancelRateCurr: curr ? rate(curr.cancelled, curr.requests) : 0,
    cancelRatePrev: prev ? rate(prev.cancelled, prev.requests) : 0,
  };
}
