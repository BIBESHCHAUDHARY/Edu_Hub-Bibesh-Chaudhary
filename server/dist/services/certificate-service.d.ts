export interface CertificateData {
    courseTitle: string;
    instituteName: string;
    studentName: string;
    completedAt: Date;
    /** Optional: full path to logo image (PNG/JPEG). If not set, uses uploads/logo.png or a text badge. */
    logoPath?: string;
}
/**
 * Generate a certificate PDF for a completed enrollment.
 * Professional layout with ornate border, seal, and refined typography.
 * Page height is computed to fit content (no excess white space).
 */
export declare function generateCertificate(enrollmentId: number, data: CertificateData): Promise<string>;
//# sourceMappingURL=certificate-service.d.ts.map