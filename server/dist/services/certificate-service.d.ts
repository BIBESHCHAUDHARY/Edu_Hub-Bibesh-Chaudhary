export interface CertificateData {
    courseTitle: string;
    instituteName: string;
    studentName: string;
    completedAt: Date;
}
/**
 * Generate a certificate PDF for a completed enrollment.
 * Saves to uploads/certificates/enrollment-{enrollmentId}.pdf
 * @returns Relative path for certificate_url (e.g. "certificates/enrollment-1.pdf")
 */
export declare function generateCertificate(enrollmentId: number, data: CertificateData): Promise<string>;
//# sourceMappingURL=certificate-service.d.ts.map