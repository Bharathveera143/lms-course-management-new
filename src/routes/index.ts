import { Router } from 'express';
import userRoutes from './user.routes';
import courseRoutes from './course.routes';
import assignmentRoutes from './assignment.routes';
import testRoutes from './test.routes';
import submissionRoutes from './submission.routes';
import certificateRoutes from './certificate.routes';
import quizRoutes from './quiz.routes';
import quizSubmissionRoutes from './quizSubmission.routes';
import reviewRoutes from './review.routes';

const router = Router();

router.use('/users', userRoutes);
router.use('/courses', courseRoutes);
router.use('/assignments', assignmentRoutes);
router.use('/tests', testRoutes);
router.use('/submissions', submissionRoutes);
router.use('/certificates', certificateRoutes);
router.use('/quizzes', quizRoutes);
router.use('/quiz-submissions', quizSubmissionRoutes);
router.use('/reviews', reviewRoutes);

export default router;
