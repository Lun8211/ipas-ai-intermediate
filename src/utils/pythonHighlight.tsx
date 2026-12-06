import type { ReactNode } from 'react';

const KEYWORDS = new Set([
  'import',
  'from',
  'as',
  'def',
  'return',
  'if',
  'else',
  'elif',
  'for',
  'in',
  'and',
  'or',
  'not',
  'None',
  'True',
  'False',
  'print',
  'len'
]);

const MODULES = new Set([
  'pd',
  'np',
  'F',
  'df',
  'scaler',
  'pipe',
  'model',
  'pca',
  'gs',
  'ct',
  'StandardScaler',
  'OneHotEncoder',
  'ColumnTransformer',
  'Pipeline',
  'make_pipeline',
  'GridSearchCV',
  'LogisticRegression',
  'SVC',
  'Ridge',
  'Lasso',
  'PCA',
  'Sequential',
  'Dense',
  'Dropout',
  'DataFrame',
  'Series',
  'TimeSeriesSplit',
  'StratifiedKFold',
  'KFold'
]);

const TOKEN_RE =
  /(#[^\n]*)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_][A-Za-z0-9_]*)\b/g;

function highlightLine(line: string, lineIdx: number): ReactNode {
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;

  TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TOKEN_RE.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const [full, comment, str, num, ident] = match;
    if (comment) {
      parts.push(
        <span key={`${lineIdx}-${key++}`} className="py-cm">
          {comment}
        </span>
      );
    } else if (str) {
      parts.push(
        <span key={`${lineIdx}-${key++}`} className="py-str">
          {str}
        </span>
      );
    } else if (num) {
      parts.push(
        <span key={`${lineIdx}-${key++}`} className="py-num">
          {num}
        </span>
      );
    } else if (ident) {
      if (KEYWORDS.has(ident)) {
        parts.push(
          <span key={`${lineIdx}-${key++}`} className="py-kw">
            {ident}
          </span>
        );
      } else if (MODULES.has(ident)) {
        parts.push(
          <span key={`${lineIdx}-${key++}`} className="py-mod">
            {ident}
          </span>
        );
      } else if (line[match.index + full.length] === '(') {
        parts.push(
          <span key={`${lineIdx}-${key++}`} className="py-fn">
            {ident}
          </span>
        );
      } else {
        parts.push(ident);
      }
    }
    lastIndex = TOKEN_RE.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }

  return parts.length > 0 ? parts : ' ';
}

export function CodeSnippet({ code }: { code: string }) {
  const lines = code.trimEnd().split('\n');
  return (
    <pre className="code-block">
      <code>
        {lines.map((line, i) => (
          <div key={i}>{highlightLine(line, i)}</div>
        ))}
      </code>
    </pre>
  );
}
