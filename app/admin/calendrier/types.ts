export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export type AvailabilityDayRelation =
  | {
      availability_date: string;
    }
  | {
      availability_date: string;
    }[]
  | null;

export type AppointmentSlotRelation =
  | {
      start_time: string;
      availability_days: AvailabilityDayRelation;
    }
  | {
      start_time: string;
      availability_days: AvailabilityDayRelation;
    }[]
  | null;

export type BookingRow = {
  id: string;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  service: string;
  option_name: string | null;
  estimated_price: number | string | null;
  status: ReservationStatus | string;
  created_at: string;
  appointment_slots: AppointmentSlotRelation;
};

export type CalendarBooking = {
  id: string;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  service: string;
  optionName: string | null;
  estimatedPrice: number;
  status: ReservationStatus | string;
  appointmentDate: string;
  startTime: string;
};

export type CalendarView =
  | "month"
  | "week"
  | "day";

export type CalendarSearchParams = {
  month?: string;
  date?: string;
  view?: string;
};

export type CalendarPageProps = {
  searchParams: Promise<CalendarSearchParams>;
};

export type CalendarDayCell =
  | {
      type: "empty";
      key: string;
    }
  | {
      type: "day";
      key: string;
      dayNumber: number;
      dateKey: string;
    };

export type CalendarStatsData = {
  total: number;
  confirmed: number;
  pending: number;
  completed: number;
  cancelled: number;
  revenue: number;
};