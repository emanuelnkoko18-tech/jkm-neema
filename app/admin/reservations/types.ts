export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export interface ReservationItem {
  id: string;

  customerName: string;
  customerEmail: string;
  customerPhone: string;

  service: string;
  optionName: string | null;
  supplements: string[];

  estimatedPrice: number | null;
  customerMessage: string | null;

  status: ReservationStatus;

  startsAt: string | null;
  endsAt: string | null;
  createdAt: string | null;
}