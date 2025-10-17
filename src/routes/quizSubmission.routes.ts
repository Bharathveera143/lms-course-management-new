import { Router } from 'express';
import { QuizSubmissionController } from '../controllers/quizSubmission.controller';
import { authenticateJWT } from '../middlewares/authMiddleware';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Quiz Submissions
 *   description: Quiz submission endpoints
 */

/**
 * @swagger
 * /quiz-submissions/start:
 *   post:
 *     summary: Start a quiz attempt for a student
 *     tags: [Quiz Submissions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       description: Quiz attempt information
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [quizId, courseId, enrollmentId]
 *             properties:
 *               quizId:
 *                 type: string
 *               courseId:
 *                 type: string
 *               enrollmentId:
 *                 type: string
 *           example:
 *             quizId: "64f1a2b3c4d5e6f7890abcd2"
 *             courseId: "64f1a2b3c4d5e6f7890abcd1"
 *             enrollmentId: "64f1a2b3c4d5e6f7890abcd3"
 *     responses:
 *       200:
 *         description: Quiz attempt started or existing in-progress returned
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/QuizSubmission'
 *       400:
 *         description: Error starting quiz attempt
 */
router.post('/start', authenticateJWT(['student']), QuizSubmissionController.startAttempt);

/**
 * @swagger
 * /quiz-submissions/submit:
 *   post:
 *     summary: Submit quiz answers
 *     tags: [Quiz Submissions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       description: Answers for a quiz
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [quizId, courseId, enrollmentId, answers]
 *             properties:
 *               quizId:
 *                 type: string
 *               courseId:
 *                 type: string
 *               enrollmentId:
 *                 type: string
 *               answers:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     questionId:
 *                       type: string
 *                     selectedOptionIndexes:
 *                       type: array
 *                       items:
 *                         type: number
 *                     textAnswer:
 *                       type: string
 *           example:
 *             quizId: "64f1a2b3c4d5e6f7890abcd2"
 *             courseId: "64f1a2b3c4d5e6f7890abcd1"
 *             enrollmentId: "64f1a2b3c4d5e6f7890abcd3"
 *             answers:
 *               - questionId: "64f1a2b3c4d5e6f7890abcd4"
 *                 selectedOptionIndexes: [0]
 *                 textAnswer: "Optional text answer"
 *     responses:
 *       200:
 *         description: Quiz submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/QuizSubmission'
 *       400:
 *         description: Error submitting quiz
 */
router.post('/submit', authenticateJWT(['student']), QuizSubmissionController.submit);

/**
 * @swagger
 * /quiz-submissions/{id}/grade:
 *   post:
 *     summary: Grade a quiz submission manually
 *     tags: [Quiz Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Submission ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [marksForAnswers]
 *             properties:
 *               marksForAnswers:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     questionId:
 *                       type: string
 *                     marksObtained:
 *                       type: number
 *                     feedback:
 *                       type: string
 *           example:
 *             marksForAnswers:
 *               - questionId: "64f1a2b3c4d5e6f7890abcd4"
 *                 marksObtained: 2
 *                 feedback: "Good answer"
 *     responses:
 *       200:
 *         description: Submission graded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/QuizSubmission'
 *       400:
 *         description: Error grading submission
 */
router.post('/:id/grade', authenticateJWT(['instructor']), QuizSubmissionController.grade);

/**
 * @swagger
 * /quiz-submissions/{id}:
 *   get:
 *     summary: Get a quiz submission by ID
 *     tags: [Quiz Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Submission ID
 *     responses:
 *       200:
 *         description: Quiz submission details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/QuizSubmission'
 *       404:
 *         description: Submission not found
 */
router.get('/:id', authenticateJWT(['instructor', 'student']), QuizSubmissionController.getById);

/**
 * @swagger
 * /quiz-submissions/quiz/{quizId}:
 *   get:
 *     summary: List all submissions for a quiz
 *     tags: [Quiz Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: quizId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Quiz ID
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           default: 1
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: List of quiz submissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 items:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/QuizSubmission'
 *                 total:
 *                   type: number
 *                 page:
 *                   type: number
 *                 limit:
 *                   type: number
 */
router.get(
  '/quiz/:quizId',
  authenticateJWT(['instructor', 'student']),
  QuizSubmissionController.listByQuiz,
);

export default router;
