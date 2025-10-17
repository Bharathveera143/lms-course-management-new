import { TestModel, ITest } from '../models/test.Model';
import { CreateTestDTO, UpdateTestDTO } from '../dtos/test.dto';
import mongoose from 'mongoose';

export class TestService {
  static async create(courseId: string, data: CreateTestDTO): Promise<ITest> {
    // Ensure courseId is ObjectId
    const courseObjId = new mongoose.Types.ObjectId(courseId);
    const doc = await TestModel.create({ ...data, course: courseObjId });
    return doc;
  }

  static async bulkCreate(courseId: string, tests: CreateTestDTO[]): Promise<ITest[]> {
    const courseObjId = new mongoose.Types.ObjectId(courseId);
    const docs = tests.map((t) => ({ ...t, course: courseObjId }));
    return TestModel.insertMany(docs);
  }

  static async getByCourse(courseId: string, page = 1, limit = 20, includeAnswers = false) {
    const skip = (page - 1) * limit;
    const filter = { course: new mongoose.Types.ObjectId(courseId) };

    // Project out correctAnswer unless explicitly requested
    const projection = includeAnswers ? {} : { correctAnswer: 0, __v: 0 };

    const [items, total] = await Promise.all([
      TestModel.find(filter, projection).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      TestModel.countDocuments(filter),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  static async getById(testId: string, includeAnswer = false) {
    const projection = includeAnswer ? {} : { correctAnswer: 0, __v: 0 };
    return TestModel.findById(testId, projection);
  }

  static async update(testId: string, payload: UpdateTestDTO) {
    // if options changed and correctAnswer present, ensure correctAnswer is within options
    const doc = await TestModel.findById(testId);
    if (!doc) throw new Error('Test not found');

    if (payload.options) {
      if (payload.correctAnswer && !payload.options.includes(payload.correctAnswer)) {
        throw new Error('correctAnswer must be one of options');
      }
      // If options provided but correctAnswer not provided, ensure current correctAnswer still exists
      if (!payload.correctAnswer && !payload.options.includes(doc.correctAnswer)) {
        throw new Error(
          'current correctAnswer is not present in new options; provide correctAnswer',
        );
      }
    }

    Object.assign(doc, payload);
    await doc.save();
    return doc;
  }

  static async remove(testId: string) {
    return TestModel.findByIdAndDelete(testId);
  }
}
