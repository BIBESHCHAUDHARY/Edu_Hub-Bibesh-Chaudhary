export interface SupportTicket {
    id: number;
    user_id: number;
    user_role: string;
    subject: string;
    message: string;
    status: string;
    admin_reply?: string;
}
export interface CreateTicketBody {
    subject: string;
    message: string;
}
//# sourceMappingURL=support.d.ts.map