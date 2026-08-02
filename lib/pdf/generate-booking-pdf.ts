import {
  PDFDocument,
  PDFFont,
  PDFPage,
  StandardFonts,
  rgb,
} from "pdf-lib";

import {
  formatBookingDate,
  formatBookingPrice,
  formatBookingTime,
  getBookingDate,
  getBookingTime,
  type BookingNotificationData,
} from "@/lib/notifications/booking-notification-types";

type PdfContext = {
  document: PDFDocument;
  page: PDFPage;
  regularFont: PDFFont;
  boldFont: PDFFont;
  y: number;
};

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;

const MARGIN_X = 55;
const CONTENT_WIDTH =
  PAGE_WIDTH - MARGIN_X * 2;

const BLACK = rgb(0.03, 0.03, 0.03);
const WHITE = rgb(1, 1, 1);
const GOLD = rgb(0.79, 0.64, 0.49);
const LIGHT_GOLD = rgb(0.98, 0.96, 0.93);
const LIGHT_GRAY = rgb(0.95, 0.95, 0.95);
const MEDIUM_GRAY = rgb(0.4, 0.4, 0.4);
const DARK_GRAY = rgb(0.16, 0.16, 0.16);
const GREEN = rgb(0.14, 0.48, 0.29);
const RED = rgb(0.68, 0.18, 0.18);

function normalizePdfText(
  value?: string | null,
): string {
  if (!value) {
    return "";
  }

  return value
    .replaceAll("’", "'")
    .replaceAll("–", "-")
    .replaceAll("—", "-")
    .replaceAll("\u00A0", " ")
    .trim();
}

function getStatusLabel(
  status?: string | null,
): string {
  switch (status) {
    case "confirmed":
      return "Confirme";

    case "cancelled":
      return "Annule";

    case "completed":
      return "Termine";

    case "pending":
      return "En attente";

    default:
      return normalizePdfText(status) ||
        "Non renseigne";
  }
}

function getStatusColor(
  status?: string | null,
) {
  switch (status) {
    case "confirmed":
    case "completed":
      return GREEN;

    case "cancelled":
      return RED;

    default:
      return GOLD;
  }
}

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
): string[] {
  const normalizedText =
    normalizePdfText(text);

  if (!normalizedText) {
    return [""];
  }

  const words = normalizedText.split(/\s+/);
  const lines: string[] = [];

  let currentLine = "";

  for (const word of words) {
    const candidate = currentLine
      ? `${currentLine} ${word}`
      : word;

    const candidateWidth =
      font.widthOfTextAtSize(
        candidate,
        fontSize,
      );

    if (
      candidateWidth <= maxWidth ||
      !currentLine
    ) {
      currentLine = candidate;
      continue;
    }

    lines.push(currentLine);
    currentLine = word;
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

function addNewPage(
  context: PdfContext,
): void {
  context.page = context.document.addPage([
    PAGE_WIDTH,
    PAGE_HEIGHT,
  ]);

  context.y = PAGE_HEIGHT - 60;
}

function ensureSpace(
  context: PdfContext,
  requiredHeight: number,
): void {
  if (
    context.y - requiredHeight >
    55
  ) {
    return;
  }

  addNewPage(context);
}

function drawTextLines(input: {
  context: PdfContext;
  text: string;
  x: number;
  font: PDFFont;
  fontSize: number;
  maxWidth: number;
  lineHeight?: number;
  color?: ReturnType<typeof rgb>;
}): number {
  const {
    context,
    text,
    x,
    font,
    fontSize,
    maxWidth,
  } = input;

  const lineHeight =
    input.lineHeight ?? fontSize + 4;

  const color =
    input.color ?? DARK_GRAY;

  const lines = wrapText(
    text,
    font,
    fontSize,
    maxWidth,
  );

  for (const line of lines) {
    context.page.drawText(line, {
      x,
      y: context.y,
      size: fontSize,
      font,
      color,
    });

    context.y -= lineHeight;
  }

  return lines.length * lineHeight;
}

function drawHeader(
  context: PdfContext,
): void {
  context.page.drawRectangle({
    x: 0,
    y: PAGE_HEIGHT - 155,
    width: PAGE_WIDTH,
    height: 155,
    color: BLACK,
  });

  context.page.drawText("JKM NEEMA", {
    x: MARGIN_X,
    y: PAGE_HEIGHT - 65,
    size: 15,
    font: context.boldFont,
    color: GOLD,
  });

  context.page.drawText(
    "FICHE DE RENDEZ-VOUS",
    {
      x: MARGIN_X,
      y: PAGE_HEIGHT - 105,
      size: 25,
      font: context.boldFont,
      color: WHITE,
    },
  );

  context.page.drawText(
    "Document administratif interne",
    {
      x: MARGIN_X,
      y: PAGE_HEIGHT - 130,
      size: 10,
      font: context.regularFont,
      color: rgb(0.8, 0.8, 0.8),
    },
  );

  context.y = PAGE_HEIGHT - 195;
}

function drawSectionTitle(
  context: PdfContext,
  title: string,
): void {
  ensureSpace(context, 45);

  context.page.drawRectangle({
    x: MARGIN_X,
    y: context.y - 8,
    width: CONTENT_WIDTH,
    height: 28,
    color: LIGHT_GOLD,
  });

  context.page.drawText(
    normalizePdfText(title).toUpperCase(),
    {
      x: MARGIN_X + 12,
      y: context.y,
      size: 10,
      font: context.boldFont,
      color: GOLD,
    },
  );

  context.y -= 43;
}

function drawInformationRow(input: {
  context: PdfContext;
  label: string;
  value?: string | null;
}): void {
  const { context } = input;

  const label = normalizePdfText(
    input.label,
  );

  const value =
    normalizePdfText(input.value) ||
    "Non renseigne";

  const labelWidth = 135;
  const valueWidth =
    CONTENT_WIDTH - labelWidth - 20;

  const valueLines = wrapText(
    value,
    context.regularFont,
    11,
    valueWidth,
  );

  const rowHeight = Math.max(
    31,
    valueLines.length * 15 + 13,
  );

  ensureSpace(context, rowHeight + 5);

  context.page.drawRectangle({
    x: MARGIN_X,
    y: context.y - rowHeight + 10,
    width: CONTENT_WIDTH,
    height: rowHeight,
    color: WHITE,
    borderColor: LIGHT_GRAY,
    borderWidth: 1,
  });

  context.page.drawText(label, {
    x: MARGIN_X + 12,
    y: context.y - 8,
    size: 10,
    font: context.boldFont,
    color: MEDIUM_GRAY,
  });

  let valueY = context.y - 8;

  for (const line of valueLines) {
    context.page.drawText(line, {
      x: MARGIN_X + labelWidth,
      y: valueY,
      size: 11,
      font: context.regularFont,
      color: DARK_GRAY,
    });

    valueY -= 15;
  }

  context.y -= rowHeight + 5;
}

function drawStatusBadge(
  context: PdfContext,
  status?: string | null,
): void {
  ensureSpace(context, 70);

  const statusLabel =
    getStatusLabel(status);

  const color =
    getStatusColor(status);

  context.page.drawRectangle({
    x: MARGIN_X,
    y: context.y - 35,
    width: CONTENT_WIDTH,
    height: 48,
    color: rgb(0.98, 0.98, 0.98),
    borderColor: color,
    borderWidth: 1.5,
  });

  context.page.drawCircle({
    x: MARGIN_X + 25,
    y: context.y - 11,
    size: 6,
    color,
  });

  context.page.drawText(
    "STATUT DU RENDEZ-VOUS",
    {
      x: MARGIN_X + 43,
      y: context.y - 2,
      size: 8,
      font: context.boldFont,
      color: MEDIUM_GRAY,
    },
  );

  context.page.drawText(statusLabel, {
    x: MARGIN_X + 43,
    y: context.y - 21,
    size: 14,
    font: context.boldFont,
    color,
  });

  context.y -= 70;
}

function drawNotesArea(
  context: PdfContext,
): void {
  ensureSpace(context, 145);

  drawSectionTitle(
    context,
    "Notes de la professionnelle",
  );

  context.page.drawRectangle({
    x: MARGIN_X,
    y: context.y - 85,
    width: CONTENT_WIDTH,
    height: 95,
    color: WHITE,
    borderColor: LIGHT_GRAY,
    borderWidth: 1,
  });

  for (let index = 1; index <= 4; index++) {
    const lineY =
      context.y - index * 19 + 5;

    context.page.drawLine({
      start: {
        x: MARGIN_X + 12,
        y: lineY,
      },
      end: {
        x:
          MARGIN_X +
          CONTENT_WIDTH -
          12,
        y: lineY,
      },
      thickness: 0.5,
      color: LIGHT_GRAY,
    });
  }

  context.y -= 115;
}

function drawFooter(
  page: PDFPage,
  regularFont: PDFFont,
  pageNumber: number,
): void {
  const footer =
    `JKM NEEMA - Fiche de rendez-vous - Page ${pageNumber}`;

  page.drawLine({
    start: {
      x: MARGIN_X,
      y: 38,
    },
    end: {
      x: PAGE_WIDTH - MARGIN_X,
      y: 38,
    },
    thickness: 0.7,
    color: LIGHT_GRAY,
  });

  page.drawText(footer, {
    x: MARGIN_X,
    y: 22,
    size: 8,
    font: regularFont,
    color: MEDIUM_GRAY,
  });
}

export async function generateBookingPdf(
  booking: BookingNotificationData,
): Promise<Uint8Array> {
  const document =
    await PDFDocument.create();

  document.setTitle(
    `Rendez-vous JKM NEEMA - ${normalizePdfText(
      booking.customer_name,
    )}`,
  );

  document.setAuthor("JKM NEEMA");
  document.setCreator(
    "Application JKM NEEMA",
  );

  document.setSubject(
    "Fiche de rendez-vous",
  );

  const regularFont =
    await document.embedFont(
      StandardFonts.Helvetica,
    );

  const boldFont =
    await document.embedFont(
      StandardFonts.HelveticaBold,
    );

  const firstPage = document.addPage([
    PAGE_WIDTH,
    PAGE_HEIGHT,
  ]);

  const context: PdfContext = {
    document,
    page: firstPage,
    regularFont,
    boldFont,
    y: PAGE_HEIGHT - 60,
  };

  drawHeader(context);
  drawStatusBadge(
    context,
    booking.status,
  );

  drawSectionTitle(
    context,
    "Informations cliente",
  );

  drawInformationRow({
    context,
    label: "Nom",
    value: booking.customer_name,
  });

  drawInformationRow({
    context,
    label: "Telephone",
    value: booking.customer_phone,
  });

  drawInformationRow({
    context,
    label: "E-mail",
    value: booking.customer_email,
  });

  drawSectionTitle(
    context,
    "Rendez-vous",
  );

  drawInformationRow({
    context,
    label: "Date",
    value: formatBookingDate(
      getBookingDate(booking),
    ),
  });

  drawInformationRow({
    context,
    label: "Heure",
    value: formatBookingTime(
      getBookingTime(booking),
    ),
  });

  drawInformationRow({
    context,
    label: "Prestation",
    value: booking.service,
  });

  drawInformationRow({
    context,
    label: "Option",
    value:
      booking.option_name ||
      "Aucune option",
  });

  drawInformationRow({
    context,
    label: "Prix estime",
    value: formatBookingPrice(
      booking.estimated_price,
    ),
  });

  drawInformationRow({
    context,
    label: "Reference",
    value: booking.id,
  });

  drawNotesArea(context);

  const pages = document.getPages();

  pages.forEach((page, index) => {
    drawFooter(
      page,
      regularFont,
      index + 1,
    );
  });

  return document.save();
}