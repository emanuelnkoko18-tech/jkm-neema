import { supabaseAdmin } from "@/lib/supabase-admin";
import { BookingPhoto } from "@/components/admin/booking-gallery/types";

export async function getBookingPhotos(
  bookingId: string,
): Promise<BookingPhoto[]> {
  const { data, error } = await supabaseAdmin
    .from("booking_photos")
    .select("*")
    .eq("booking_id", bookingId)
    .order("sort_order")
    .order("created_at");

  if (error) {
    console.error(error);
    return [];
  }

  return (data ?? []) as BookingPhoto[];
}