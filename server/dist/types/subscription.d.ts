export interface SubscriptionPlan {
    id: number;
    name: string;
    slug: string;
    price: number;
    duration_days: number;
    features: string[];
    is_active: boolean;
}
export interface CreatePlanBody {
    name: string;
    slug: string;
    price: number;
    duration_days: number;
    features?: string[];
}
//# sourceMappingURL=subscription.d.ts.map