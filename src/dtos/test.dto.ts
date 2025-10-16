// src/dto/test.dto.ts
export interface CreateTestDTO {
  question: string;
  options: string[];
  correctAnswer: string;
  marks: number;
}

export interface UpdateTestDTO {
  question?: string;
  options?: string[];
  correctAnswer?: string;
  marks?: number;
}
