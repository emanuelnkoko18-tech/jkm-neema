export type DashboardBookingStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export type DashboardAvailabilityDayRelation =
  | {
      availability_date: string;
    }
  | {
      availability_date: string;
    }[]
  | null;

export type DashboardAppointmentSlotRelation =
  | {
      start_time: string;
      availability_days: DashboardAvailabilityDayRelation;
    }
  | {
      start_time: string;
      availability_days: DashboardAvailabilityDayRelation;
    }[]
  | null;

export type DashboardBookingRow = {
  id: string;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  service: string;
  option_name: string | null;
  estimated_price: number | string | null;
  status: DashboardBookingStatus | string;
  created_at: string;
  appointment_slots: DashboardAppointmentSlotRelation;
};

export type DashboardBooking = {
  id: string;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  service: string;
  optionName: string | null;
  estimatedPrice: number;
  status: DashboardBookingStatus | string;
  appointmentDate: string;
  startTime: string;
  createdAt: string;
};

export type DashboardStatsData = {
  today: number;
  week: number;
  month: number;
  revenue: number;
};

export type DashboardRevenueData = {
  month: string;
  revenue: number;
};

export type DashboardServiceData = {
  name: string;
  reservations: number;
};

export type DashboardStatusData = {
  name: string;
  value: number;
  status: DashboardBookingStatus;
};

export type DashboardChartsData = {
  revenue: DashboardRevenueData[];
  services: DashboardServiceData[];
  statuses: DashboardStatusData[];
};

export type DashboardRecentActivity = {
  id: string;
  customerName: string;
  service: string;
  status: string;
  createdAt: string;
};

export type DashboardLoyalCustomer = {
  id: string;
  customerName: string;
  visits: number;
  totalSpent: number;
};

export type DashboardWeekdayData = {
  day: string;
  reservations: number;
};

export type DashboardHourData = {
  hour: string;
  reservations: number;
};

export type DashboardGoalData = {
  currentRevenue: number;
  targetRevenue: number;
  percentage: number;
};

export type DashboardInsightsData = {
  recentActivity: DashboardRecentActivity[];
  loyalCustomers: DashboardLoyalCustomer[];
  weekdays: DashboardWeekdayData[];
  hours: DashboardHourData[];
  goal: DashboardGoalData;
};