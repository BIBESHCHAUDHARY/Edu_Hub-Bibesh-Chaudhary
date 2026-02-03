export interface Payment {
    id: number;
    student_id: number;
    course_id?: number;
    bundle_id?: number;
    amount: number;
    currency: string;
    provider: string;
    provider_payment_id?: string;
    status: string;
    metadata?: Record<string, unknown>;
}
export interface CreatePaymentBody {
    course_id?: number;
    bundle_id?: number;
    amount: number;
    provider: string;
    provider_payment_id?: string;
    status: string;
    metadata?: Record<string, unknown>;
}
//# sourceMappingURL=payment.d.ts.map