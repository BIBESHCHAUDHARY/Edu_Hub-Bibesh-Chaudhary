export interface Enrollment {
    id: number;
    student_id: number;
    course_id: number;
    enrolled_at: Date;
    completed_at?: Date;
    progress_percent: number;
    certificate_url?: string;
}
//# sourceMappingURL=enrollment.d.ts.map