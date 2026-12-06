interface QuestionPaletteProps {
  questionIds: string[];
  currentIndex: number;
  answers: Record<string, number>;
  flaggedIds?: string[];
  /** Pass answerKey map only in immediate-feedback practice mode */
  answerKey?: Record<string, number>;
  onJump: (index: number) => void;
}

export function QuestionPalette({
  questionIds,
  currentIndex,
  answers,
  flaggedIds = [],
  answerKey,
  onJump
}: QuestionPaletteProps) {
  return (
    <div className="palette-grid" role="navigation" aria-label="題號導覽格">
      {questionIds.map((qid, idx) => {
        const chosen = answers[qid];
        const isCurrent = idx === currentIndex;
        const isFlagged = flaggedIds.includes(qid);
        let stateClass = '';
        if (chosen !== undefined) {
          if (answerKey) {
            stateClass = chosen === answerKey[qid] ? 'palette-item--correct' : 'palette-item--wrong';
          } else {
            stateClass = 'palette-item--answered';
          }
        }
        return (
          <button
            key={qid}
            type="button"
            className={`palette-item ${stateClass} ${isCurrent ? 'palette-item--current' : ''}`}
            onClick={() => onJump(idx)}
            aria-label={`跳至第 ${idx + 1} 題${isFlagged ? '（已標記）' : ''}`}
            aria-current={isCurrent ? 'step' : undefined}
          >
            {idx + 1}
            {isFlagged ? <span className="palette-flag-dot" aria-hidden="true" /> : null}
          </button>
        );
      })}
    </div>
  );
}
