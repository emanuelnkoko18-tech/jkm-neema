import type {
  CalendarBooking,
  CalendarDayCell,
  CalendarStatsData,
  CalendarView,
} from "./types";

export const WEEK_DAYS = [
  "Lun",
  "Mar",
  "Mer",
  "Jeu",
  "Ven",
  "Sam",
  "Dim",
];

export const STATUS_LABELS: Record<
  string,
  string
> = {
  pending: "En attente",
  confirmed: "Confirmée",
  completed: "Terminée",
  cancelled: "Annulée",
};

export const STATUS_STYLES: Record<
  string,
  string
> = {
  pending:
    "border-amber-500/30 bg-amber-500/10 text-amber-300",
  confirmed:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  completed:
    "border-blue-500/30 bg-blue-500/10 text-blue-300",
  cancelled:
    "border-red-500/30 bg-red-500/10 text-red-300",
};

export const STATUS_DOT_STYLES: Record<
  string,
  string
> = {
  pending: "bg-amber-400",
  confirmed: "bg-emerald-400",
  completed: "bg-blue-400",
  cancelled: "bg-red-400",
};

export function getSingleRelation<T>(
  relation: T | T[] | null,
): T | null {
  if (!relation) {
    return null;
  }

  if (Array.isArray(relation)) {
    return relation[0] ?? null;
  }

  return relation;
}

export function parseSelectedMonth(
  value?: string,
) {
  const currentDate = new Date();

  if (!value || !/^\d{4}-\d{2}$/.test(value)) {
    return {
      year: currentDate.getFullYear(),
      monthIndex: currentDate.getMonth(),
    };
  }

  const [yearString, monthString] =
    value.split("-");

  const year = Number(yearString);
  const monthIndex = Number(monthString) - 1;

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(monthIndex) ||
    monthIndex < 0 ||
    monthIndex > 11
  ) {
    return {
      year: currentDate.getFullYear(),
      monthIndex: currentDate.getMonth(),
    };
  }

  return {
    year,
    monthIndex,
  };
}

export function parseSelectedDate(
  value?: string,
) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date();
  }

  const parsedDate = new Date(
    `${value}T12:00:00`,
  );

  if (Number.isNaN(parsedDate.getTime())) {
    return new Date();
  }

  return parsedDate;
}

export function parseCalendarView(
  value?: string,
): CalendarView {
  if (
    value === "week" ||
    value === "day"
  ) {
    return value;
  }

  return "month";
}

export function formatMonthQuery(
  year: number,
  monthIndex: number,
) {
  return `${year}-${String(
    monthIndex + 1,
  ).padStart(2, "0")}`;
}

export function formatDateKey(
  year: number,
  monthIndex: number,
  day: number,
) {
  return `${year}-${String(
    monthIndex + 1,
  ).padStart(2, "0")}-${String(
    day,
  ).padStart(2, "0")}`;
}

export function formatDateFromObject(
  date: Date,
) {
  return formatDateKey(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
}

export function formatTime(
  value: string,
) {
  return value.slice(0, 5);
}

export function formatPrice(
  value: number,
) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

export function isSameDate(
  firstDate: Date,
  secondDate: Date,
) {
  return (
    firstDate.getFullYear() ===
      secondDate.getFullYear() &&
    firstDate.getMonth() ===
      secondDate.getMonth() &&
    firstDate.getDate() ===
      secondDate.getDate()
  );
}

export function getMonthBounds(
  year: number,
  monthIndex: number,
) {
  const firstDay = new Date(
    year,
    monthIndex,
    1,
  );

  const lastDay = new Date(
    year,
    monthIndex + 1,
    0,
  );

  return {
    firstDay,
    lastDay,
    firstDateKey: formatDateKey(
      year,
      monthIndex,
      1,
    ),
    lastDateKey: formatDateKey(
      year,
      monthIndex,
      lastDay.getDate(),
    ),
  };
}

export function buildMonthCells(
  year: number,
  monthIndex: number,
): CalendarDayCell[] {
  const firstDay = new Date(
    year,
    monthIndex,
    1,
  );

  const lastDay = new Date(
    year,
    monthIndex + 1,
    0,
  );

  const firstDayIndex =
    (firstDay.getDay() + 6) % 7;

  const cells: CalendarDayCell[] = [];

  for (
    let index = 0;
    index < firstDayIndex;
    index += 1
  ) {
    cells.push({
      type: "empty",
      key: `empty-start-${index}`,
    });
  }

  for (
    let dayNumber = 1;
    dayNumber <= lastDay.getDate();
    dayNumber += 1
  ) {
    const dateKey = formatDateKey(
      year,
      monthIndex,
      dayNumber,
    );

    cells.push({
      type: "day",
      key: dateKey,
      dayNumber,
      dateKey,
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push({
      type: "empty",
      key: `empty-end-${cells.length}`,
    });
  }

  return cells;
}

export function groupBookingsByDate(
  bookings: CalendarBooking[],
) {
  const bookingsByDate = new Map<
    string,
    CalendarBooking[]
  >();

  for (const booking of bookings) {
    const currentBookings =
      bookingsByDate.get(
        booking.appointmentDate,
      ) ?? [];

    currentBookings.push(booking);

    bookingsByDate.set(
      booking.appointmentDate,
      currentBookings,
    );
  }

  return bookingsByDate;
}

export function sortBookings(
  bookings: CalendarBooking[],
) {
  return [...bookings].sort(
    (firstBooking, secondBooking) => {
      const firstDateTime = `${firstBooking.appointmentDate}T${firstBooking.startTime}`;
      const secondDateTime = `${secondBooking.appointmentDate}T${secondBooking.startTime}`;

      return firstDateTime.localeCompare(
        secondDateTime,
      );
    },
  );
}

export function calculateCalendarStats(
  bookings: CalendarBooking[],
): CalendarStatsData {
  const confirmed = bookings.filter(
    (booking) =>
      booking.status === "confirmed",
  ).length;

  const pending = bookings.filter(
    (booking) =>
      booking.status === "pending",
  ).length;

  const completed = bookings.filter(
    (booking) =>
      booking.status === "completed",
  ).length;

  const cancelled = bookings.filter(
    (booking) =>
      booking.status === "cancelled",
  ).length;

  const revenue = bookings
    .filter(
      (booking) =>
        booking.status === "completed",
    )
    .reduce(
      (total, booking) =>
        total + booking.estimatedPrice,
      0,
    );

  return {
    total:
      bookings.length - cancelled,
    confirmed,
    pending,
    completed,
    cancelled,
    revenue,
  };
}

export function getWeekDays(
  selectedDate: Date,
) {
  const selectedDayIndex =
    (selectedDate.getDay() + 6) % 7;

  const monday = new Date(selectedDate);

  monday.setDate(
    selectedDate.getDate() -
      selectedDayIndex,
  );

  return Array.from(
    {
      length: 7,
    },
    (_, index) => {
      const date = new Date(monday);

      date.setDate(
        monday.getDate() + index,
      );

      return date;
    },
  );
}

export function getBookingsForDate(
  bookings: CalendarBooking[],
  date: Date,
) {
  const dateKey =
    formatDateFromObject(date);

  return bookings.filter(
    (booking) =>
      booking.appointmentDate === dateKey,
  );
}