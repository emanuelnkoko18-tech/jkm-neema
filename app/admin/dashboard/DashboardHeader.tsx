type DashboardHeaderProps = {
  currentDate: Date;
};

function formatCurrentDate(date: Date) {
  return new Intl.DateTimeFormat(
    "fr-FR",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Europe/Paris",
    },
  ).format(date);
}

function getGreeting(date: Date) {
  const parts =
    new Intl.DateTimeFormat(
      "fr-FR",
      {
        hour: "2-digit",
        hourCycle: "h23",
        timeZone: "Europe/Paris",
      },
    ).formatToParts(date);

  const hourPart =
    parts.find(
      (part) =>
        part.type === "hour",
    );

  const hour = Number(
    hourPart?.value ?? "0",
  );

  if (hour < 12) {
    return "Bonjour";
  }

  if (hour < 18) {
    return "Bon après-midi";
  }

  return "Bonsoir";
}

export default function DashboardHeader({
  currentDate,
}: DashboardHeaderProps) {
  const greeting =
    getGreeting(currentDate);

  const dateLabel =
    formatCurrentDate(
      currentDate,
    );

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#292929] bg-[#111111] p-6 shadow-2xl shadow-black/30 sm:p-8">
      <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#C9A27E]/10 blur-3xl" />

      <div className="absolute -bottom-24 left-24 h-48 w-48 rounded-full bg-[#C9A27E]/5 blur-3xl" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C9A27E]">
            Tableau de bord
          </p>

          <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
            {greeting} 👋
          </h1>

          <p className="mt-3 capitalize text-zinc-400">
            {dateLabel}
          </p>

          <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-500">
            Retrouvez les rendez-vous, les clientes et
            les performances de JKM NEEMA.
          </p>
        </div>

        <div className="rounded-2xl border border-[#40362C] bg-[#0B0B0B]/80 px-5 py-4 backdrop-blur">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Espace professionnel
          </p>

          <p className="mt-2 text-lg font-semibold tracking-[0.18em] text-[#C9A27E]">
            JKM NEEMA
          </p>
        </div>
      </div>
    </section>
  );
}