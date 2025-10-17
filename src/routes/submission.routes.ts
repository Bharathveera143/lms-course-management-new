import { Router } from 'express';
import { SubmissionController } from '../controllers/submission.controller';
import { authenticateJWT } from '../middlewares/authMiddleware';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Submissions
 *   description: Manage assignment and test submissions
 */

/**
 * @swagger
 * /submissions/assignment/{assignmentId}/course/{courseId}/student/{studentId}:
 *   post:
 *     summary: Submit an assignment
 *     description: Allows a student to submit an assignment for a specific course.
 *     security:
 *       - bearerAuth: []
 *     tags: [Submissions]
 *     parameters:
 *       - in: path
 *         name: assignmentId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - answer
 *             properties:
 *               answer:
 *                 type: string
 *                 description: The student's answer text or URL.
 *               attachments:
 *                 type: array
 *                 items:
 *                   type: string
 *                   description: Optional file URLs (if any)
 *     responses:
 *       201:
 *         description: Assignment submitted successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized (missing or invalid token)
 */
router.post(
  '/assignment/:assignmentId/course/:courseId/student/:studentId',
  authenticateJWT(['student']),
  SubmissionController.submitAssignment,
);

/**
 * @swagger
 * /submissions/test/{testId}/course/{courseId}/student/{studentId}:
 *   post:
 *     summary: Submit a test
 *     description: Allows a student to submit a test. The test is auto-evaluated if possible.
 *     security:
 *       - bearerAuth: []
 *     tags: [Submissions]
 *     parameters:
 *       - in: path
 *         name: testId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - answer
 *             properties:
 *               answer:
 *                 type: string
 *                 description: Student's test answer
 *     responses:
 *       201:
 *         description: Test submitted and evaluated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized (missing or invalid token)
 */
router.post(
  '/test/:testId/course/:courseId/student/:studentId',
  authenticateJWT(['student']),
  SubmissionController.submitTest,
);

/**
 * @swagger
 * /submissions/evaluate/{submissionId}:
 *   put:
 *     summary: Evaluate a submission
 *     description: Allows an instructor or admin to assign marks and feedback for a submission.
 *     security:
 *       - bearerAuth: []
 *     tags: [Submissions]
 *     parameters:
 *       - in: path
 *         name: submissionId
 *         required: true
 *         schema:
 *           type: string
 *           description: ID of the submission to evaluate
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - marks
 *             properties:
 *               marks:
 *                 type: number
 *                 example: 85
 *               feedback:
 *                 type: string
 *                 example: "Excellent work, keep it up!"
 *     responses:
 *       200:
 *         description: Submission evaluated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *       403:
 *         description: Forbidden (insufficient permission)
 */
router.put(
  '/evaluate/:submissionId',
  authenticateJWT(['instructor', 'admin']),
  SubmissionController.evaluate,
);

export default router;
