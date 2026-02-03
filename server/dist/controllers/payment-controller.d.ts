import type { Request, Response } from "express";
export declare const createPayment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Initiate Khalti ePayment: returns payment_url for redirect. Amount in paisa. */
export declare const initiateKhaltiPayment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Verify with Khalti lookup, then create payment + enrollment. Expects pidx, course_id, amount (paisa). */
export declare const confirmKhaltiPayment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Initiate eSewa ePay: returns form URL and form data for frontend to POST. Amount in NPR. */
export declare const initiateEsewaPayment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/** Verify with eSewa status API, then create payment + enrollment. Expects transaction_uuid, course_id, total_amount (NPR). */
export declare const confirmEsewaPayment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listPaymentsByStudent: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listAllPayments: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const revenueByInstitute: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=payment-controller.d.ts.map