import type { Request, Response } from "express";
export declare const createPayment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Initiate Khalti ePayment: returns payment_url for redirect. Amount in paisa. */
export declare const initiateKhaltiPayment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Initiate Khalti bundle payment: returns payment_url for redirect. Amount in paisa. */
export declare const initiateKhaltiBundlePayment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Verify with Khalti lookup, then create bundle payment + enrollments. Expects pidx, bundle_id, amount (paisa). */
export declare const confirmKhaltiBundlePayment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Verify with Khalti lookup, then create payment + enrollment. Expects pidx, course_id, amount (paisa). */
export declare const confirmKhaltiPayment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Initiate eSewa ePay: returns form URL and form data for frontend to POST. Amount in NPR. */
export declare const initiateEsewaPayment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Verify with eSewa status API, then create payment + enrollment. Expects transaction_uuid, course_id, total_amount (NPR). */
export declare const confirmEsewaPayment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Initiate eSewa payment for a bundle. Returns form URL and form data for frontend to POST. */
export declare const initiateEsewaBundlePayment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Verify eSewa bundle payment and create payment + enrollments. Expects transaction_uuid, bundle_id, total_amount (NPR). */
export declare const confirmEsewaBundlePayment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listPaymentsByStudent: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** List payouts for the current instructor (50% of course payments). */
export declare const listPayoutsByInstructor: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listAllPayments: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** List revenue for the current institute (50% of course payments; instructor gets the other 50%). */
export declare const revenueByInstitute: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=payment-controller.d.ts.map