import { body, param } from 'express-validator';

export const createQuizValidator = [
  param('courseId').isMongoId().withMessage('Invalid courseId'),
  body('title').isString().notEmpty(),
  body('questions').isArray({ min: 1 }).withMessage('At least one question required'),
  body('questions.*.text').isString().notEmpty(),
  body('questions.*.kind').isIn(['mcq', 'coding', 'subjective']),
  // if MCQ ensure options exist
  body('questions.*').custom((q) => {
    if (q.kind === 'mcq') {
      if (!Array.isArray(q.options) || q.options.length < 2) {
        throw new Error('MCQ must have at least 2 options');
      }
    }
    return true;
  }),
  body('passingMarks').optional().isNumeric(),
  body('timeLimitMinutes').optional().isNumeric(),
];

export const submitQuizValidator = [
  param('quizId').isMongoId().withMessage('Invalid quizId'),
  body('studentId').isMongoId().withMessage('Invalid studentId'),
  body('enrollmentId').isMongoId().withMessage('Invalid enrollmentId'),
  body('answers').isArray(),
  body('answers.*.questionId').isMongoId(),
  // more granular checks can be added per question kind at runtime
];
