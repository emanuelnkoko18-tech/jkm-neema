type DownloadBookingPdfButtonProps = {
  bookingId: string;
};

export default function DownloadBookingPdfButton({
  bookingId,
}: DownloadBookingPdfButtonProps) {
  const downloadUrl =
    `/api/admin/bookings/${encodeURIComponent(
      bookingId,
    )}/pdf`;

  return (
    <a
      href={downloadUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="
        inline-flex
        min-h-11
        items-center
        justify-center
        gap-2
        rounded-xl
        border
        border-[#C9A27E]
        bg-[#C9A27E]
        px-5
        py-3
        text-sm
        font-semibold
        text-black
        transition
        hover:bg-[#B9906C]
        focus:outline-none
        focus:ring-2
        focus:ring-[#C9A27E]
        focus:ring-offset-2
      "
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className="h-5 w-5"
      >
        <path
          d="M12 3v12m0 0 4-4m-4 4-4-4"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <path
          d="M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      Télécharger la fiche PDF
    </a>
  );
}