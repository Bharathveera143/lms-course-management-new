export interface CreateReviewDTO {
  courseId: string;
  studentId: string;
  enrollmentId: string;
  rating: number;
  title?: string;
  comment?: string;
}

export interface ModerateReviewDTO {
  status: 'approved' | 'rejected';
  moderationReason?: string;
}
