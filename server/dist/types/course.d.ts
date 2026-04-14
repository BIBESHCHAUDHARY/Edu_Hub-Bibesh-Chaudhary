export interface Course {
    id: number;
    institute_id: number;
    instructor_id?: number;
    title: string;
    slug?: string;
    description?: string;
    duration_hours?: number;
    price?: number;
    max_students?: number;
    thumbnail_url?: string;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}
export interface CreateCourseContentItem {
    title: string;
    content_type: string;
    url?: string;
    sort_order?: number;
}
export interface CreateCourseBody {
    title: string;
    description?: string;
    duration_hours?: number;
    price?: number;
    max_students?: number;
    instructor_id?: number;
    thumbnail_url?: string;
    /** At least one content item is required to create a course. */
    content: CreateCourseContentItem[];
    category_id?: number;
    tag_ids?: number[];
}
export interface UpdateCourseBody {
    title?: string;
    description?: string;
    duration_hours?: number;
    price?: number;
    max_students?: number;
    is_active?: boolean;
    instructor_id?: number;
    thumbnail_url?: string;
}
export interface CourseContentBody {
    title: string;
    content_type: string;
    file_path?: string;
    url?: string;
    sort_order?: number;
    duration_seconds?: number;
}
//# sourceMappingURL=course.d.ts.map