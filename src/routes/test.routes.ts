// src/routes/test.routes.ts
import { Router } from 'express';
import { TestController } from '../controllers/test.controller';
import {
  createTestValidator,
  getByCourseValidator,
  idParamValidator,
  updateTestValidator,
} from '../validation/test.validator';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Tests
 *   description: Manage tests (MCQ questions) for each course
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Test:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           description: Unique ID of the test
 *         course:
 *           type: string
 *           description: Course ID reference
 *         question:
 *           type: string
 *         options:
 *           type: array
 *           items:
 *             type: string
 *         marks:
 *           type: number
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     CreateTestInput:
 *       type: object
 *       required:
 *         - question
 *         - options
 *         - correctAnswer
 *         - marks
 *       properties:
 *         question:
 *           type: string
 *           example: "What is 2 + 2?"
 *         options:
 *           type: array
 *           items:
 *             type: string
 *           example: ["3", "4", "5"]
 *         correctAnswer:
 *           type: string
 *           example: "4"
 *         marks:
 *           type: number
 *           example: 1
 *     BulkTestInput:
 *       type: object
 *       required: [tests]
 *       properties:
 *         tests:
 *           type: array
 *           items:
 *             $ref: "#/components/schemas/CreateTestInput"
 */

/**
 * @swagger
 * /tests/{courseId}:
 *   post:
 *     summary: Create a single test question for a course
 *     tags: [Tests]
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema:
 *           type: string
 *           example: 6715a8f3a7b345bb7640c5ab
 *         description: ID of the course
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CreateTestInput"
 *     responses:
 *       201:
 *         description: Test created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 test:
 *                   $ref: "#/components/schemas/Test"
 *       400:
 *         description: Invalid input or validation failed
 */
router.post('/:courseId', createTestValidator, asyncHandler(TestController.create));

/**
 * @swagger
 * /tests/{courseId}/bulk:
 *   post:
 *     summary: Bulk create multiple test questions for a course
 *     tags: [Tests]
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/BulkTestInput"
 *           example:
 *             tests:
 *               - question: "Which planet is known as the Red Planet?"
 *                 options: ["Earth", "Mars", "Jupiter"]
 *                 correctAnswer: "Mars"
 *                 marks: 2
 *               - question: "What is 5 x 3?"
 *                 options: ["8", "10", "15"]
 *                 correctAnswer: "15"
 *                 marks: 1
 *     responses:
 *       201:
 *         description: Bulk tests created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 createdCount:
 *                   type: number
 *       400:
 *         description: Invalid input
 */
router.post('/:courseId/bulk', asyncHandler(TestController.bulkCreate));

/**
 * @swagger
 * /tests/{courseId}:
 *   get:
 *     summary: Get paginated tests for a specific course
 *     tags: [Tests]
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: includeAnswers
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Include correct answers in response (use only for admin)
 *     responses:
 *       200:
 *         description: Paginated list of tests
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                 page:
 *                   type: integer
 *                 limit:
 *                   type: integer
 *                 totalPages:
 *                   type: integer
 *                 items:
 *                   type: array
 *                   items:
 *                     $ref: "#/components/schemas/Test"
 *       400:
 *         description: Invalid courseId
 */
router.get('/:courseId', getByCourseValidator, asyncHandler(TestController.getByCourse));

/**
 * @swagger
 * /tests/id/{testId}:
 *   get:
 *     summary: Get a single test by its ID
 *     tags: [Tests]
 *     parameters:
 *       - in: path
 *         name: testId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: includeAnswers
 *         schema:
 *           type: boolean
 *           default: false
 *     responses:
 *       200:
 *         description: Test details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/Test"
 *       404:
 *         description: Test not found
 */
router.get('/id/:testId', idParamValidator, asyncHandler(TestController.getById));

/**
 * @swagger
 * /tests/id/{testId}:
 *   patch:
 *     summary: Update a specific test question
 *     tags: [Tests]
 *     parameters:
 *       - in: path
 *         name: testId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CreateTestInput"
 *           example:
 *             question: "Updated question"
 *             options: ["3", "4", "5"]
 *             correctAnswer: "4"
 *             marks: 2
 *     responses:
 *       200:
 *         description: Test updated successfully
 *       404:
 *         description: Test not found
 */
router.patch('/id/:testId', updateTestValidator, asyncHandler(TestController.update));

/**
 * @swagger
 * /tests/id/{testId}:
 *   delete:
 *     summary: Delete a test question
 *     tags: [Tests]
 *     parameters:
 *       - in: path
 *         name: testId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Test deleted successfully
 *       404:
 *         description: Test not found
 */
router.delete('/id/:testId', idParamValidator, asyncHandler(TestController.remove));

export default router;
