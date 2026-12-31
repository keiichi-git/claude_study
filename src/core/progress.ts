import { calculateAccuracy } from './scoring';
import type { AnswerRecord, Exam } from './types';

export interface DomainProgress {
  domainId: string;
  /** 解答済みの問題数（同じ問題の解き直しは 1 問と数える） */
  answeredCount: number;
  correctCount: number;
  /** 正答率（0〜1）。未解答なら null */
  accuracy: number | null;
}

export interface DomainPriority {
  domainId: string;
  /** 出題比率 × 伸びしろ。大きいほど優先 */
  score: number;
}

/** 問題 ID ごとの最新の解答。同時刻なら配列で後にあるものを採用する */
export function getLatestAnswers(answers: readonly AnswerRecord[]): Map<string, AnswerRecord> {
  const latest = new Map<string, AnswerRecord>();
  for (const answer of answers) {
    const known = latest.get(answer.questionId);
    if (!known || answer.answeredAt >= known.answeredAt) {
      latest.set(answer.questionId, answer);
    }
  }
  return latest;
}

/** ドメイン別の習熟度。試験定義の順に全ドメインを返す */
export function summarizeDomains(exam: Exam, answers: readonly AnswerRecord[]): DomainProgress[] {
  const latest = [
    ...getLatestAnswers(answers.filter((answer) => answer.examId === exam.examId)).values(),
  ];
  return exam.domains.map((domain) => {
    const inDomain = latest.filter((answer) => answer.domainId === domain.id);
    const correctCount = inDomain.filter((answer) => answer.isCorrect).length;
    return {
      domainId: domain.id,
      answeredCount: inDomain.length,
      correctCount,
      accuracy: calculateAccuracy(correctCount, inDomain.length),
    };
  });
}

/** 次に優先して学ぶべき順にドメインを並べる。同点なら試験定義の順 */
export function rankDomainsByPriority(
  exam: Exam,
  answers: readonly AnswerRecord[],
): DomainPriority[] {
  const accuracies = new Map(
    summarizeDomains(exam, answers).map((summary) => [summary.domainId, summary.accuracy]),
  );
  return exam.domains
    .map((domain) => ({
      domainId: domain.id,
      score: domain.weight * (1 - (accuracies.get(domain.id) ?? 0)),
    }))
    .sort((a, b) => b.score - a.score);
}
