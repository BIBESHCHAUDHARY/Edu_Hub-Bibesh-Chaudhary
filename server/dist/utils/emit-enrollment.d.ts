/** Emit course-enrolled event to the student via Socket.IO and create a DB notification.
 *  Safe to call; logs errors without throwing.
 */
export declare function emitCourseEnrolled(studentId: number, courseId: number, courseTitle: string): Promise<void>;
//# sourceMappingURL=emit-enrollment.d.ts.map