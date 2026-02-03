import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
// @ts-expect-error - pdfkit has no types in @types
import PDFDocument from "pdfkit";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(process.cwd(), "uploads");
const certificatesDir = path.join(uploadsDir, "certificates");
/**
 * Generate a certificate PDF for a completed enrollment.
 * Saves to uploads/certificates/enrollment-{enrollmentId}.pdf
 * @returns Relative path for certificate_url (e.g. "certificates/enrollment-1.pdf")
 */
export async function generateCertificate(enrollmentId, data) {
    if (!fs.existsSync(certificatesDir)) {
        fs.mkdirSync(certificatesDir, { recursive: true });
    }
    const fileName = `enrollment-${enrollmentId}.pdf`;
    const filePath = path.join(certificatesDir, fileName);
    const relativePath = `certificates/${fileName}`;
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ size: "A4", margin: 50 });
        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);
        const pageWidth = doc.page.width;
        // Header
        doc
            .fontSize(28)
            .font("Helvetica-Bold")
            .text("Certificate of Completion", 0, 80, {
            align: "center",
            width: pageWidth,
        });
        doc.moveDown(1.5);
        doc
            .fontSize(12)
            .font("Helvetica")
            .text("This is to certify that", 0, doc.y, {
            align: "center",
            width: pageWidth,
        });
        doc.moveDown(0.8);
        doc
            .fontSize(18)
            .font("Helvetica-Bold")
            .text(data.studentName, 0, doc.y, { align: "center", width: pageWidth });
        doc.moveDown(1.2);
        doc
            .fontSize(12)
            .font("Helvetica")
            .text("has successfully completed the course", 0, doc.y, {
            align: "center",
            width: pageWidth,
        });
        doc.moveDown(0.5);
        doc
            .fontSize(16)
            .font("Helvetica-Bold")
            .text(data.courseTitle, 0, doc.y, { align: "center", width: pageWidth });
        doc.moveDown(0.5);
        doc
            .fontSize(12)
            .font("Helvetica")
            .text(`offered by ${data.instituteName}`, 0, doc.y, {
            align: "center",
            width: pageWidth,
        });
        doc.moveDown(1.5);
        const completedStr = data.completedAt instanceof Date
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
        doc
            .fontSize(11)
            .font("Helvetica")
            .text(`Completed on ${completedStr}`, 0, doc.y, {
            align: "center",
            width: pageWidth,
        });
        doc.moveDown(2);
        doc
            .fontSize(10)
            .font("Helvetica")
            .text("EduHub - Online Learning Platform", 0, doc.page.height - 60, {
            align: "center",
            width: pageWidth,
        });
        doc.end();
        stream.on("finish", () => resolve(relativePath));
        stream.on("error", reject);
        doc.on("error", reject);
    });
}
//# sourceMappingURL=certificate-service.js.map