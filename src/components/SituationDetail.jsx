import { useState } from "react"
import { AnswerMeta } from "./AnswerMeta.jsx"
import { useApp } from "../state.jsx"

export function SituationDetail() {
  const { entries, openId, closeSituation, askInChat } = useApp()
  const entry = entries.find((item) => item.id === openId)
  const [picked, setPicked] = useState(null)
  const [showAll, setShowAll] = useState(false)

  if (!entry) return null
  const revealed = showAll || picked

  return (
    <div className="px-4 pt-3 pb-8">
      <button type="button" onClick={closeSituation} className="text-sm font-semibold text-terra">
        ← К ситуациям
      </button>
      <p className="mt-4 text-xs font-semibold tracking-wide text-muted uppercase">{entry.topic}</p>
      <h2 className="mt-1 font-serif text-[1.7rem] leading-tight text-ink">{entry.situation}</h2>

      <section className="mt-5 rounded-3xl border border-line bg-card p-4">
        <p className="text-xs font-semibold tracking-wide text-sage uppercase">
          Правильно / неправильно
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink">{entry.quiz.prompt}</p>
        <div className="mt-3 space-y-2">
          {choicesFor(entry).map((choice) => {
            const selected = picked === choice.id
            const tone =
              !picked
                ? "border-line bg-paper"
                : choice.id === "right"
                  ? "border-sage bg-sage/10"
                  : "border-terra/40 bg-terra/5"
            return (
              <button
                key={choice.id}
                type="button"
                disabled={Boolean(picked)}
                onClick={() => setPicked(choice.id)}
                className={`w-full rounded-2xl border px-3 py-3 text-left text-sm leading-snug ${tone} ${
                  selected ? "ring-2 ring-ink/15" : ""
                }`}
              >
                {choice.text}
              </button>
            )
          })}
        </div>
        {picked ? (
          <p className="mt-3 text-sm leading-relaxed text-ink">
            {picked === "right"
              ? "Да, это ближе к тому, что описывают жители."
              : "Так легко сделать, и это как раз тот жест, от которого местные просят воздержаться."}
          </p>
        ) : null}
      </section>

      {revealed ? (
        <div className="mt-4 space-y-3">
          <Block title="Что это обычно значит" text={entry.what_it_really_means} />
          <Block title="Что сделать" text={entry.what_to_do} />
          <Block title="Чего лучше не делать" text={entry.what_not_to_do} />
          <Block title="Как можно сказать" text={`«${entry.example_phrase}»`} />
          <div className="rounded-3xl bg-card px-4 py-1">
            <AnswerMeta entry={entry} />
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="mt-4 text-sm font-semibold text-ink underline decoration-line underline-offset-4"
        >
          Сразу открыть разбор
        </button>
      )}

      <button
        type="button"
        onClick={() => askInChat(entry.situation)}
        className="mt-5 w-full rounded-full bg-ink px-4 py-3 text-sm font-semibold text-paper"
      >
        Спросить в чате об этом
      </button>
    </div>
  )
}

function choicesFor(entry) {
  const pair = [
    { id: "right", text: entry.quiz.right },
    { id: "wrong", text: entry.quiz.wrong },
  ]
  const flip = [...entry.id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 2 === 1
  return flip ? [pair[1], pair[0]] : pair
}

function Block({ title, text }) {
  return (
    <section className="rounded-3xl bg-card px-4 py-3">
      <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink">{text}</p>
    </section>
  )
}
