import type { Exam } from '../core/types';

/** 対応している試験の一覧。試験を追加するときはここに 1 件足す */
export const EXAMS: readonly Exam[] = [
  {
    examId: 'ccao-f',
    code: 'CCAO-F',
    name: 'Claude Certified Associate – Foundations',
    guideVersion: 'v1.1（2026年12月改定）',
    questionCount: 70,
    scoredQuestionCount: 60,
    durationMinutes: 120,
    passingScore: 720,
    domains: [
      { id: 'd1', name: 'タスク定義とプロンプト設計', weight: 15 },
      { id: 'd2', name: '出力の評価と品質管理', weight: 20 },
      { id: 'd3', name: '機能・モデル・コンテキストの選択', weight: 15 },
      { id: 'd4', name: '業務フロー設計と組み込み', weight: 18 },
      { id: 'd5', name: '設定とナレッジ管理', weight: 15 },
      { id: 'd6', name: '責任ある利用・データ保護・ガバナンス', weight: 17 },
    ],
  },
];

/** 最初に表示する試験 */
export const DEFAULT_EXAM_ID = 'ccao-f';
