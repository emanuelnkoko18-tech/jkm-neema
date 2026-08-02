import type {
  DashboardBooking,
  DashboardChartsData,
  DashboardHourData,
  DashboardInsightsData,
  DashboardLoyalCustomer,
  DashboardRecentActivity,
  DashboardRevenueData,
  DashboardServiceData,
  DashboardStatusData,
  DashboardWeekdayData,
} from "./types";

const MONTH_LABELS = [
  "Jan.",
  "Fév.",
  "Mars",
  "Avr.",
  "Mai",
  "Juin",
  "Juil.",
  "Août",
  "Sept.",
  "Oct.",
  "Nov.",
  "Déc.",
];

const WEEKDAY_CONFIGURATION = [
  {
    dayIndex: 1,
    label: "Lun.",
  },
  {
    dayIndex: 2,
    label: "Mar.",
  },
  {
    dayIndex: 3,
    label: "Mer.",
  },
  {
    dayIndex: 4,
    label: "Jeu.",
  },
  {
    dayIndex: 5,
    label: "Ven.",
  },
  {
    dayIndex: 6,
    label: "Sam.",
  },
  {
    dayIndex: 0,
    label: "Dim.",
  },
];

function createMonthKey(
  year: number,
  monthIndex: number,
) {
  return `${year}-${String(monthIndex + 1).padStart(
    2,
    "0",
  )}`;
}

function getLastMonths(
  currentDate: Date,
  count: number,
) {
  return Array.from(
    {
      length: count,
    },
    (_, index) => {
      const monthsToSubtract =
        count - index - 1;

      const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() -
          monthsToSubtract,
        1,
        12,
      );

      return {
        key: createMonthKey(
          date.getFullYear(),
          date.getMonth(),
        ),
        label: MONTH_LABELS[date.getMonth()],
      };
    },
  );
}

function getCurrentMonthKey(
  currentDate: Date,
) {
  return createMonthKey(
    currentDate.getFullYear(),
    currentDate.getMonth(),
  );
}

function createAppointmentDate(
  booking: DashboardBooking,
) {
  return new Date(
    `${booking.appointmentDate}T${booking.startTime}`,
  );
}

function buildRevenueData(
  bookings: DashboardBooking[],
  currentDate: Date,
): DashboardRevenueData[] {
  const months = getLastMonths(
    currentDate,
    6,
  );

  return months.map((month) => {
    const revenue = bookings
      .filter(
        (booking) =>
          booking.status === "completed" &&
          booking.appointmentDate.startsWith(
            month.key,
          ),
      )
      .reduce(
        (total, booking) =>
          total +
          booking.estimatedPrice,
        0,
      );

    return {
      month: month.label,
      revenue,
    };
  });
}

function buildServiceData(
  bookings: DashboardBooking[],
): DashboardServiceData[] {
  const serviceCounts = new Map<
    string,
    number
  >();

  bookings
    .filter(
      (booking) =>
        booking.status !== "cancelled",
    )
    .forEach((booking) => {
      const serviceName =
        booking.service.trim() ||
        "Autre prestation";

      const currentCount =
        serviceCounts.get(serviceName) ??
        0;

      serviceCounts.set(
        serviceName,
        currentCount + 1,
      );
    });

  return Array.from(
    serviceCounts.entries(),
  )
    .map(([name, reservations]) => ({
      name,
      reservations,
    }))
    .sort(
      (firstService, secondService) =>
        secondService.reservations -
        firstService.reservations,
    )
    .slice(0, 5);
}

function buildStatusData(
  bookings: DashboardBooking[],
): DashboardStatusData[] {
  const statusConfiguration: DashboardStatusData[] =
    [
      {
        name: "En attente",
        value: 0,
        status: "pending",
      },
      {
        name: "Confirmées",
        value: 0,
        status: "confirmed",
      },
      {
        name: "Terminées",
        value: 0,
        status: "completed",
      },
      {
        name: "Annulées",
        value: 0,
        status: "cancelled",
      },
    ];

  return statusConfiguration.map(
    (statusItem) => ({
      ...statusItem,
      value: bookings.filter(
        (booking) =>
          booking.status ===
          statusItem.status,
      ).length,
    }),
  );
}

function buildRecentActivity(
  bookings: DashboardBooking[],
): DashboardRecentActivity[] {
  return [...bookings]
    .sort((firstBooking, secondBooking) =>
      secondBooking.createdAt.localeCompare(
        firstBooking.createdAt,
      ),
    )
    .slice(0, 6)
    .map((booking) => ({
      id: booking.id,
      customerName:
        booking.customerName,
      service: booking.service,
      status: booking.status,
      createdAt: booking.createdAt,
    }));
}

function createCustomerKey(
  booking: DashboardBooking,
) {
  if (booking.customerEmail) {
    return `email:${booking.customerEmail
      .trim()
      .toLowerCase()}`;
  }

  if (booking.customerPhone) {
    return `phone:${booking.customerPhone.replace(
      /\s+/g,
      "",
    )}`;
  }

  return `name:${booking.customerName
    .trim()
    .toLowerCase()}`;
}

function buildLoyalCustomers(
  bookings: DashboardBooking[],
): DashboardLoyalCustomer[] {
  const customerMap = new Map<
    string,
    DashboardLoyalCustomer
  >();

  bookings
    .filter(
      (booking) =>
        booking.status !== "cancelled",
    )
    .forEach((booking) => {
      const customerKey =
        createCustomerKey(booking);

      const existingCustomer =
        customerMap.get(customerKey);

      const completedAmount =
        booking.status === "completed"
          ? booking.estimatedPrice
          : 0;

      if (existingCustomer) {
        existingCustomer.visits += 1;
        existingCustomer.totalSpent +=
          completedAmount;

        return;
      }

      customerMap.set(customerKey, {
        id: customerKey,
        customerName:
          booking.customerName,
        visits: 1,
        totalSpent: completedAmount,
      });
    });

  return Array.from(customerMap.values())
    .sort((firstCustomer, secondCustomer) => {
      if (
        secondCustomer.totalSpent !==
        firstCustomer.totalSpent
      ) {
        return (
          secondCustomer.totalSpent -
          firstCustomer.totalSpent
        );
      }

      return (
        secondCustomer.visits -
        firstCustomer.visits
      );
    })
    .slice(0, 5);
}

function buildWeekdayData(
  bookings: DashboardBooking[],
  currentDate: Date,
): DashboardWeekdayData[] {
  const currentMonthKey =
    getCurrentMonthKey(currentDate);

  const currentMonthBookings =
    bookings.filter(
      (booking) =>
        booking.status !==
          "cancelled" &&
        booking.appointmentDate.startsWith(
          currentMonthKey,
        ),
    );

  return WEEKDAY_CONFIGURATION.map(
    (weekday) => ({
      day: weekday.label,
      reservations:
        currentMonthBookings.filter(
          (booking) =>
            createAppointmentDate(
              booking,
            ).getDay() ===
            weekday.dayIndex,
        ).length,
    }),
  );
}

function buildHourData(
  bookings: DashboardBooking[],
  currentDate: Date,
): DashboardHourData[] {
  const currentMonthKey =
    getCurrentMonthKey(currentDate);

  const hourMap = new Map<
    string,
    number
  >();

  bookings
    .filter(
      (booking) =>
        booking.status !==
          "cancelled" &&
        booking.appointmentDate.startsWith(
          currentMonthKey,
        ),
    )
    .forEach((booking) => {
      const hour = `${booking.startTime.slice(
        0,
        2,
      )}h`;

      const currentCount =
        hourMap.get(hour) ?? 0;

      hourMap.set(
        hour,
        currentCount + 1,
      );
    });

  return Array.from(hourMap.entries())
    .map(([hour, reservations]) => ({
      hour,
      reservations,
    }))
    .sort((firstHour, secondHour) =>
      firstHour.hour.localeCompare(
        secondHour.hour,
      ),
    );
}

function buildMonthlyGoal(
  bookings: DashboardBooking[],
  currentDate: Date,
  targetRevenue: number,
) {
  const currentMonthKey =
    getCurrentMonthKey(currentDate);

  const currentRevenue = bookings
    .filter(
      (booking) =>
        booking.status ===
          "completed" &&
        booking.appointmentDate.startsWith(
          currentMonthKey,
        ),
    )
    .reduce(
      (total, booking) =>
        total +
        booking.estimatedPrice,
      0,
    );

  const percentage =
    targetRevenue > 0
      ? Math.min(
          Math.round(
            (currentRevenue /
              targetRevenue) *
              100,
          ),
          100,
        )
      : 0;

  return {
    currentRevenue,
    targetRevenue,
    percentage,
  };
}

export function buildDashboardChartsData(
  bookings: DashboardBooking[],
  currentDate: Date,
): DashboardChartsData {
  return {
    revenue: buildRevenueData(
      bookings,
      currentDate,
    ),
    services:
      buildServiceData(bookings),
    statuses:
      buildStatusData(bookings),
  };
}

export function buildDashboardInsightsData(
  bookings: DashboardBooking[],
  currentDate: Date,
  targetRevenue = 5000,
): DashboardInsightsData {
  return {
    recentActivity:
      buildRecentActivity(bookings),
    loyalCustomers:
      buildLoyalCustomers(bookings),
    weekdays: buildWeekdayData(
      bookings,
      currentDate,
    ),
    hours: buildHourData(
      bookings,
      currentDate,
    ),
    goal: buildMonthlyGoal(
      bookings,
      currentDate,
      targetRevenue,
    ),
  };
}