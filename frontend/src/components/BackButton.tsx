export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" aria-label="Voltar" className="back-arrow" onClick={onClick}>
      <svg aria-hidden="true" width="46" height="34" viewBox="0 0 52 36">
        <path
          d="M 5 18 Q 13 10 23 5 Q 25 4 24 7 L 21 13 Q 34 10 45 13 Q 49 14 47 20 Q 46 23 43 22 Q 31 19 21 22 L 25 29 Q 26 32 23 30 Q 12 26 5 20 Q 3 19 5 18 Z"
          fill="#C97C95"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="back-arrow-tooltip" aria-hidden="true">Voltar</span>
    </button>
  )
}
