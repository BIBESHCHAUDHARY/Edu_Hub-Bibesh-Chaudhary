import fs from "fs";
import path from "path";
import { Writable } from "stream";
import { fileURLToPath } from "url";
// @ts-expect-error - pdfkit has no types in @types
import PDFDocument from "pdfkit";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDir = path.join(process.cwd(), "uploads");
const certificatesDir = path.join(uploadsDir, "certificates");

/** Default logo path: uploads/logo.png. Replace with your EduHub logo for best results. */
const DEFAULT_LOGO_PATH = path.join(uploadsDir, "logo.png");

export interface CertificateData {
  courseTitle: string;
  instituteName: string;
  studentName: string;
  completedAt: Date;
  /** Optional: full path to logo image (PNG/JPEG). If not set, uses uploads/logo.png or a text badge. */
  logoPath?: string;
}

const PAGE_WIDTH = 595;
const MARGIN = 48;
const INNER_PAD = 20;
const CENTER_X = PAGE_WIDTH / 2;
/** Spacing between text blocks to avoid overlap when text wraps. */
const BLOCK_SPACING = 10;
/** Seal radius; content bottom = sealY + this. */
const SEAL_RADIUS = 28;
/** Margin below the seal (page ends just below VERIFIED text). */
const BOTTOM_MARGIN = 20;

// Professional color palette
const COLORS = {
  navy: "#0f172a",
  navyLight: "#1e293b",
  gold: "#b8860b",
  goldLight: "#daa520",
  cream: "#faf9f6",
  gray: "#475569",
  grayLight: "#64748b",
  white: "#ffffff",
};

/**
 * Resolve logo path: use provided path, then default uploads/logo.png. Return null if no file exists.
 */
function resolveLogoPath(logoPath?: string): string | null {
  const candidates = logoPath ? [path.resolve(logoPath)] : [DEFAULT_LOGO_PATH];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

/**
 * Draw an ornate frame: outer thick border, inner thin border, and corner accents.
 */
function drawOrnateFrame(
  doc: InstanceType<typeof PDFDocument>,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const cornerLen = 24;
  const thick = 2;
  const thin = 0.75;

  doc.save();
  doc.strokeColor(COLORS.navy).lineWidth(thick);
  doc.rect(x, y, w, h).stroke();
  doc.strokeColor(COLORS.gold).lineWidth(thin);
  doc.rect(x + 8, y + 8, w - 16, h - 16).stroke();

  // Corner accents (L-shaped)
  doc.strokeColor(COLORS.gold).lineWidth(1.5);
  const corners: [number, number][] = [
    [x + 12, y + 12],
    [x + w - 12, y + 12],
    [x + w - 12, y + h - 12],
    [x + 12, y + h - 12],
  ];
  const paths: [number, number][][] = [
    [
      [0, cornerLen],
      [cornerLen, 0],
    ],
    [
      [-cornerLen, 0],
      [0, cornerLen],
    ],
    [
      [0, -cornerLen],
      [-cornerLen, 0],
    ],
    [
      [cornerLen, 0],
      [0, -cornerLen],
    ],
  ];
  corners.forEach(([cx, cy], i) => {
    const pair = paths[i];
    if (!pair || pair.length < 2) return;
    const d1 = pair[0] as [number, number];
    const d2 = pair[1] as [number, number];
    doc
      .moveTo(cx, cy)
      .lineTo(cx + d1[0], cy + d1[1])
      .stroke();
    doc
      .moveTo(cx, cy)
      .lineTo(cx + d2[0], cy + d2[1])
      .stroke();
  });
  doc.restore();
}

/**
 * Draw logo area: image or styled text badge.
 */
function drawLogo(
  doc: InstanceType<typeof PDFDocument>,
  centerX: number,
  y: number,
  logoPath: string | null,
) {
  const logoWidth = 140;
  const logoHeight = 44;

  if (logoPath) {
    try {
      doc.image(logoPath, centerX - logoWidth / 2, y, { width: logoWidth });
    } catch {
      drawTextLogo(doc, y + logoHeight / 2);
    }
  } else {
    drawTextLogo(doc, y + logoHeight / 2);
  }
}

function drawTextLogo(doc: InstanceType<typeof PDFDocument>, centerY: number) {
  const opts = { align: "center" as const, width: PAGE_WIDTH };
  doc.fontSize(24).font("Helvetica-Bold").fillColor(COLORS.navy);
  const titleLineHeight = doc.currentLineHeight(true);
  doc.fontSize(9).font("Helvetica");
  const subtitleLineHeight = doc.currentLineHeight(true);
  const gap = 10;
  const blockHeight = titleLineHeight + gap + subtitleLineHeight;
  let yTop = centerY - blockHeight / 2 + 5;

  doc.fontSize(24).font("Helvetica-Bold").fillColor(COLORS.navy);
  doc.text("EduHub", 0, yTop, opts);
  doc.fontSize(9).font("Helvetica").fillColor(COLORS.gray);
  doc.text("Online Learning Platform", 0, yTop + titleLineHeight + gap, opts);
  doc.fillColor("#000000");
}

/**
 * Decorative divider: two lines with a small diamond in the center.
 */
function drawDivider(
  doc: InstanceType<typeof PDFDocument>,
  y: number,
  width: number = 120,
) {
  const half = width / 2;
  doc.save();
  doc.strokeColor(COLORS.gold).lineWidth(0.8);
  doc
    .moveTo(CENTER_X - half, y)
    .lineTo(CENTER_X - 6, y)
    .stroke();
  doc
    .moveTo(CENTER_X + 6, y)
    .lineTo(CENTER_X + half, y)
    .stroke();
  doc.fillColor(COLORS.gold).strokeColor(COLORS.gold).lineWidth(0.5);
  doc.circle(CENTER_X, y, 4).fillAndStroke();
  doc.restore();
}

/**
 * Draw a circular seal/badge (e.g. bottom corner) for an official look.
 */
function drawSeal(doc: InstanceType<typeof PDFDocument>, x: number, y: number) {
  const r = 28;
  doc.save();
  doc.strokeColor(COLORS.gold).fillColor(COLORS.cream).lineWidth(1.5);
  doc.circle(x, y, r).fillAndStroke();
  doc.circle(x, y, r - 4).stroke();
  doc.fontSize(8).font("Helvetica-Bold").fillColor(COLORS.navy);
  doc.text("EDUHUB", 0, y - 4, { align: "center", width: PAGE_WIDTH });
  doc.fontSize(6).font("Helvetica").fillColor(COLORS.gray);
  doc.text("VERIFIED", 0, y + 4, { align: "center", width: PAGE_WIDTH });
  doc.restore();
}

/**
 * Measure content height using the same layout and fonts so page height can fit content.
 * Uses a throwaway PDF doc (piped to a no-op stream) to get accurate font metrics.
 */
function measureContentHeight(data: CertificateData): number {
  const noop = new Writable({
    write(_ch: unknown, _enc: string, cb: () => void) {
      cb();
    },
  });
  const doc = new PDFDocument({ size: [PAGE_WIDTH, 842], margin: 0 });
  doc.pipe(noop);

  const textOpt = { align: "center" as const, width: PAGE_WIDTH };
  let y = MARGIN + 28;
  y += 56; // logo
  y += 24; // divider
  doc.fontSize(11).font("Times-Roman");
  y += doc.heightOfString("This is to certify that", textOpt) + BLOCK_SPACING;
  doc.fontSize(24).font("Times-Bold");
  y += doc.heightOfString(data.studentName, textOpt) + BLOCK_SPACING;
  doc.fontSize(11).font("Times-Roman");
  y +=
    doc.heightOfString("has successfully completed the course", textOpt) +
    BLOCK_SPACING;
  doc.fontSize(16).font("Times-Bold");
  y += doc.heightOfString(data.courseTitle, textOpt) + BLOCK_SPACING;
  doc.fontSize(11).font("Times-Roman");
  const offeredText = `offered by ${data.instituteName}`;
  y += doc.heightOfString(offeredText, textOpt) + 24;
  const completedStr =
    data.completedAt instanceof Date
      ? data.completedAt.toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : new Date(data.completedAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });
  y += 20; // divider
  doc.fontSize(10).font("Times-Roman");
  y += doc.heightOfString("Date of completion", textOpt) + 6;
  doc.fontSize(12).font("Times-Bold");
  y += doc.heightOfString(completedStr, textOpt) + 32;
  const sealY = y + SEAL_RADIUS;
  const contentBottom = sealY + SEAL_RADIUS;
  doc.end();
  return contentBottom + BOTTOM_MARGIN;
}

/**
 * Generate a certificate PDF for a completed enrollment.
 * Professional layout with ornate border, seal, and refined typography.
 * Page height is computed to fit content (no excess white space).
 */
export async function generateCertificate(
  enrollmentId: number,
  data: CertificateData,
): Promise<string> {
  if (!fs.existsSync(certificatesDir)) {
    fs.mkdirSync(certificatesDir, { recursive: true });
  }

  const fileName = `enrollment-${enrollmentId}.pdf`;
  const filePath = path.join(certificatesDir, fileName);
  const relativePath = `certificates/${fileName}`;

  const logoPath = resolveLogoPath(data.logoPath);

  const pageHeight = measureContentHeight(data);
  const frameX = MARGIN - INNER_PAD;
  const frameY = MARGIN - INNER_PAD;
  const frameW = PAGE_WIDTH - 2 * MARGIN + 2 * INNER_PAD;
  const frameH = pageHeight - 2 * MARGIN + 2 * INNER_PAD;

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: [PAGE_WIDTH, pageHeight], margin: 0 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Background
    doc.rect(0, 0, PAGE_WIDTH, pageHeight).fill(COLORS.cream);

    // Ornate frame
    drawOrnateFrame(doc, frameX, frameY, frameW, frameH);

    let y = MARGIN + 28;

    // Logo
    drawLogo(doc, CENTER_X, y, logoPath);
    y += 56;

    drawDivider(doc, y, 100);
    y += 24;

    const textOpt = { align: "center" as const, width: PAGE_WIDTH };

    // Main title — elegant and prominent
    doc.fontSize(11).font("Times-Roman").fillColor(COLORS.gray);
    const h1 = doc.heightOfString("This is to certify that", textOpt);
    doc.text("This is to certify that", 0, y, textOpt);
    y += h1 + BLOCK_SPACING;

    // Student name — focal point
    doc.fontSize(24).font("Times-Bold").fillColor(COLORS.navy);
    const hName = doc.heightOfString(data.studentName, textOpt);
    doc.text(data.studentName, 0, y, textOpt);
    y += hName + BLOCK_SPACING;

    doc.fontSize(11).font("Times-Roman").fillColor(COLORS.gray);
    const h2 = doc.heightOfString(
      "has successfully completed the course",
      textOpt,
    );
    doc.text("has successfully completed the course", 0, y, textOpt);
    y += h2 + BLOCK_SPACING;

    // Course title in a subtle “ribbon” feel (bold, slightly larger)
    doc.fontSize(16).font("Times-Bold").fillColor(COLORS.navyLight);
    const hCourse = doc.heightOfString(data.courseTitle, textOpt);
    doc.text(data.courseTitle, 0, y, textOpt);
    y += hCourse + BLOCK_SPACING;

    doc.fontSize(11).font("Times-Roman").fillColor(COLORS.grayLight);
    const offeredText = `offered by ${data.instituteName}`;
    const hOffered = doc.heightOfString(offeredText, textOpt);
    doc.text(offeredText, 0, y, textOpt);
    y += hOffered + 24;

    // Date of completion
    const completedStr =
      data.completedAt instanceof Date
        ? data.completedAt.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })
        : new Date(data.completedAt).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          });

    drawDivider(doc, y, 80);
    y += 20;

    doc.fontSize(10).font("Times-Roman").fillColor(COLORS.gray);
    const hDateLabel = doc.heightOfString("Date of completion", textOpt);
    doc.text("Date of completion", 0, y, textOpt);
    y += hDateLabel + 6;
    doc.fontSize(12).font("Times-Bold").fillColor(COLORS.navy);
    const hDate = doc.heightOfString(completedStr, textOpt);
    doc.text(completedStr, 0, y, textOpt);
    y += hDate + 32;

    // Seal and Certificate ID just below main content (removes large white-space gap)
    const sealY = y + SEAL_RADIUS;
    drawSeal(doc, MARGIN + 50, sealY);

    doc.fontSize(8).font("Helvetica").fillColor(COLORS.grayLight);
    doc.text(
      `Certificate ID: #${enrollmentId}`,
      PAGE_WIDTH - MARGIN - 140,
      sealY - 8,
      { width: 130, align: "right" },
    );

    doc.end();

    stream.on("finish", () => resolve(relativePath));
    stream.on("error", reject);
    doc.on("error", reject);
  });
}
