import { getExam } from './core/exam';
import { DEFAULT_EXAM_ID, EXAMS } from './data/exams';

export function App() {
  const exam = getExam(EXAMS, DEFAULT_EXAM_ID);

  return (
    <main className="page">
      <h1>Claude Study — 準備中</h1>
      {exam && (
        <section aria-labelledby="domains-heading">
          <h2 id="domains-heading">{exam.code} の出題ドメイン</h2>
          <ol className="domain-list">
            {exam.domains.map((domain) => (
              <li key={domain.id} className="domain-card">
                <span>{domain.name}</span>
                <span className="domain-weight">{domain.weight}%</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </main>
  );
}
