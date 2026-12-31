/** 出題・集計の単位となる試験ドメイン */
export interface ExamDomain {
  /** 試験内で一意。別の試験とは重複しうるため、必ず examId と組で扱う */
  id: string;
  name: string;
  /** 出題比率（%）。1 試験の合計は 100 */
  weight: number;
}

export interface Exam {
  examId: string;
  /** 試験コード（例: CCAO-F） */
  code: string;
  name: string;
  /** 準拠する試験ガイドの版 */
  guideVersion: string;
  /** 総出題数（非採点の問題を含む） */
  questionCount: number;
  /** 採点対象の問題数 */
  scoredQuestionCount: number;
  durationMinutes: number;
  /** 合格ライン（100〜1000 スケール） */
  passingScore: number;
  domains: readonly ExamDomain[];
}

export interface GuideTopic {
  /** 全試験を通して一意 */
  id: string;
  examId: string;
  domainId: string;
  title: string;
  /** 要点 */
  keyPoints: readonly string[];
  /** 実務での具体例 */
  examples: readonly string[];
  /** よくある誤解・ひっかけポイント */
  pitfalls: readonly string[];
}

export interface Question {
  /** 全試験を通して一意 */
  id: string;
  examId: string;
  domainId: string;
  text: string;
  choices: readonly string[];
  /** 正解の選択肢番号（0 始まり）。単一選択は要素 1 つ、複数選択は 2 つ以上 */
  correctIndexes: readonly number[];
  explanation: string;
}

/** 1 回の解答。同じ問題を解き直すたびに 1 件増える */
export interface AnswerRecord {
  questionId: string;
  examId: string;
  domainId: string;
  selectedIndexes: readonly number[];
  isCorrect: boolean;
  /** 解答時刻（エポックミリ秒）。最新の解答の判定に使う */
  answeredAt: number;
  /** 解答した日（利用者の端末での YYYY-MM-DD） */
  studyDate: string;
}

/** 「あとで見直す」マーク */
export interface ReviewFlag {
  questionId: string;
  /** マークした時刻（エポックミリ秒） */
  flaggedAt: number;
}

/** 1 試験分の学習進捗 */
export interface StudyProgress {
  examId: string;
  completedTopicIds: readonly string[];
  answers: readonly AnswerRecord[];
  reviewFlags: readonly ReviewFlag[];
}
