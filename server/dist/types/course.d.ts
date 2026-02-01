export interface Course {
    id: number;
    institute_id: number;
    title: string;
    description?: string;
    duration_hours?: number;
    price?: number;
    max_students?: number;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}
export interface CreateCourseBody {
    title: string;
    description?: string;
    duration_hours?: number;
    price?: number;
    max_students?: number;
}
export interface UpdateCourseBody {
    title?: string;
    description?: string;
    duration_hours?: number;
    price?: number;
    max_students?: number;
    is_active?: boolean;
}
//# sourceMappingURL=course.d.ts.map