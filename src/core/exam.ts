import type { Exam, ExamDomain } from './types';

export function getExam(exams: readonly Exam[], examId: string): Exam | undefined {
  return exams.find((exam) => exam.examId === examId);
}

/** 未知の試験なら空配列を返す */
export function getDomains(exams: readonly Exam[], examId: string): readonly ExamDomain[] {
  return getExam(exams, examId)?.domains ?? [];
}

export function getTotalWeight(exam: Exam): number {
  return exam.domains.reduce((total, domain) => total + domain.weight, 0);
}

/** 出題比率がすべて正の数で、合計が 100% か */
export function hasValidWeights(exam: Exam): boolean {
  return (
    exam.domains.every((domain) => domain.weight > 0) &&
    // 小数の比率を足したときの誤差を許容する
    Math.abs(getTotalWeight(exam) - 100) < 1e-6
  );
}
