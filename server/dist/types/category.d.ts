export interface Category {
    id: number;
    name: string;
    slug: string;
    institute_id?: number;
    created_by?: number;
}
export interface CreateCategoryBody {
    name: string;
    slug?: string;
    institute_id?: number;
}
//# sourceMappingURL=category.d.ts.map