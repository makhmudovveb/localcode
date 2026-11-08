import { useState } from "react"
import { TOPIC_BAR, TOPICS } from "../data/regions.js"
import { confidenceOf } from "../lib/match.js"
import { useApp } from "../state.jsx"

export function Situations() {
  const { entries, openSituation } = useApp()
  const [topic, setTopic] = useState("Все")
  const visible = topic === "Все" ? entries : entries.filter((entry) => entry.topic === topic)

  return (
    <div className="px-4 pt-4 pb-6">
      <p className="text-sm leading-relaxed text-muted">
        Частые ситуации этого города. Откройте карточку или спросите своими словами в чате.
      </p>
      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4">
        {["Все", ...TOPICS].map((item) => {
          const active = item === topic
          return (
            <button
              key={item}
              type="button"
              onClick={() => setTopic(item)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${
                active ? "bg-ink text-paper" : "bg-card text-ink ring-1 ring-line"
              }`}
            >
              {item}
            </button>
          )
        })}
      </div>
      <div className="mt-4 space-y-3">
        {visible.map((entry) => {
          const confidence = confidenceOf(entry)
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => openSituation(entry.id)}
              className="flex w-full overflow-hidden rounded-3xl border border-line bg-card text-left"
            >
              <span className={`w-1.5 shrink-0 ${TOPIC_BAR[entry.topic] || "bg-terra"}`} />
              <span className="block px-4 py-3">
                <span className="text-xs font-semibold tracking-wide text-muted uppercase">
                  {entry.topic}
                </span>
                <span className="mt-1 block font-serif text-lg leading-snug text-ink">
                  {entry.situation}
                </span>
                <span className="mt-2 block text-xs text-muted">
                  {entry.local_confirmations} местных · {confidence.label.toLowerCase()} уверенность
                </span>
              </span>
            </button>
          )
        })}
        {!visible.length ? (
          <p className="rounded-3xl bg-card px-4 py-6 text-sm text-muted">
            В этом городе пока нет карточек по теме «{topic}».
          </p>
        ) : null}
      </div>
    </div>
  )
}
