import { confidenceOf } from "../lib/match.js"

const TONE = {
  high: "bg-sage/15 text-sage",
  mid: "bg-gold/15 text-gold",
  low: "bg-terra/10 text-terra",
}

export function AnswerMeta({ entry }) {
  const confidence = confidenceOf(entry)
  return (
    <div className="mt-3 space-y-2 border-t border-line pt-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-semibold text-ink">
          Подтверждено {entry.local_confirmations} местными
        </p>
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${TONE[confidence.level]}`}>
          {confidence.label}
        </span>
      </div>
      {entry.variations ? (
        <p className="text-sm leading-snug text-muted">
          <span className="font-semibold text-ink">Не везде одинаково. </span>
          {entry.variations}
        </p>
      ) : null}
    </div>
  )
}
