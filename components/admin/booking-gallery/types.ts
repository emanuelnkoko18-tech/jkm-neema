export type BookingPhotoType =
  | "before"
  | "after"
  | "side"
  | "back"
  | "other";

export interface BookingPhoto {
  id: string;
  booking_id: string;
  customer_id: string;

  type: BookingPhotoType;

  image_path: string;
  image_url: string | null;

  title: string | null;
  notes: string | null;

  sort_order: number;

  created_at: string;
  updated_at: string;
}