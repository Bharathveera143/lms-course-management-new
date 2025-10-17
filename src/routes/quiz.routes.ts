import { Router } from 'express';
import { QuizController } from '../controllers/quiz.controller';
import { authenticateJWT } from '../middlewares/authMiddleware';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Quizzes
 *   description: Quiz management endpoints
 */

/**
 * @swagger
 * /quizzes:
 *   post:
 *     summary: Create a new quiz
 *     tags: [Quizzes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [courseId, title, questions]
 *             properties:
 *               courseId:
 *                 type: string
 *                 description: Course ID
 *               title:
 *                 type: string
 *                 description: Quiz title
 *               description:
 *                 type: string
 *                 description: Quiz description
 *               passingMarks:
 *                 type: number
 *                 description: Marks required to pass
 *               timeLimitMinutes:
 *                 type: number
 *                 description: Quiz duration in minutes
 *               questions:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [text, kind]
 *                   properties:
 *                     text:
 *                       type: string
 *                     kind:
 *                       type: string
 *                       enum: [mcq, coding, subjective]
 *                     options:
 *                       type: array
 *                       items: { type: string }
 *                     correctOptionIndexes:
 *                       type: array
 *                       items: { type: number }
 *                     maxMarks:
 *                       type: number
 *           example:
 *             courseId: "64f1a2b3c4d5e6f7890abcd1"
 *             title: "JavaScript Basics"
 *             description: "Basic JS Quiz"
 *             passingMarks: 5
 *             timeLimitMinutes: 15
 *             questions:
 *               - text: "What is JS?"
 *                 kind: "mcq"
 *                 options: ["Language", "Framework", "Library"]
 *                 correctOptionIndexes: [0]
 *                 maxMarks: 1
 *     responses:
 *       201:
 *         description: Quiz created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quiz'
 *       400:
 *         description: Bad request
 */
router.post('/', authenticateJWT(['instructor']), QuizController.createQuiz);

/**
 * @swagger
 * /quizzes/{id}:
 *   patch:
 *     summary: Update an existing quiz
 *     tags: [Quizzes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Quiz ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               passingMarks:
 *                 type: number
 *               timeLimitMinutes:
 *                 type: number
 *               questions:
 *                 type: array
 *                 items:
 *                   type: object
 *     responses:
 *       200:
 *         description: Quiz updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quiz'
 *       404:
 *         description: Quiz not found
 */
router.patch('/:id', authenticateJWT(['instructor']), QuizController.updateQuiz);

/**
 * @swagger
 * /quizzes/{id}:
 *   get:
 *     summary: Get quiz by ID
 *     tags: [Quizzes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Quiz ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Quiz details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quiz'
 *       404:
 *         description: Quiz not found
 */
router.get('/:id', authenticateJWT(['instructor', 'student']), QuizController.getQuizById);

/**
 * @swagger
 * /quizzes/course/{courseId}:
 *   get:
 *     summary: List all quizzes for a course
 *     tags: [Quizzes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: courseId
 *         in: path
 *         required: true
 *         description: Course ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of quizzes
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Quiz'
 */
router.get(
  '/course/:courseId',
  authenticateJWT(['instructor', 'student']),
  QuizController.getQuizzesByCourse,
);

export default router;
