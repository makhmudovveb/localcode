import { useEffect, useRef } from "react"
import { EXAMPLES } from "../data/regions.js"
import { modelConfigured } from "../lib/llm.js"
import { useApp } from "../state.jsx"
import { AnswerMeta } from "./AnswerMeta.jsx"

export function ChatPane() {
  const {
    region,
    entries,
    messages,
    pending,
    chatDraft,
    setChatDraft,
    sendQuestion,
    askLocals,
    openSituation,
  } = useApp()
  const endRef = useRef(null)
  const example = EXAMPLES[region.city]
  const chips = [example, ...entries.slice(0, 2).map((entry) => entry.situation)].filter(Boolean)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" })
  }, [messages, pending])

  function submit() {
    sendQuestion(chatDraft)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-3">
        <p className="rounded-2xl bg-sage/10 px-3 py-2 text-sm leading-snug text-sage">
          Отвечаю только по записям: {region.city}. Если ситуации нет в базе, так и скажу.
        </p>
        {!messages.length ? (
          <div className="mt-6">
            <p className="font-serif text-2xl leading-tight text-ink">Спросите как есть</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Например, про приглашение домой, чаевые или одежду у входа. Я не буду дописывать то,
              чего жители этого города здесь не оставляли.
            </p>
          </div>
        ) : null}
        <div className="mt-4 space-y-3">
          {messages.map((message) =>
            message.role === "user" ? (
              <p
                key={message.id}
                className="ml-8 rounded-3xl rounded-br-md bg-ink px-4 py-3 text-sm leading-relaxed text-paper"
              >
                {message.text}
              </p>
            ) : (
              <article key={message.id} className="rounded-3xl rounded-bl-md bg-card px-4 py-3">
                <p className="text-sm leading-relaxed whitespace-pre-wrap text-ink">{message.text}</p>
                {message.note ? <p className="mt-2 text-xs text-muted">{message.note}</p> : null}
                {message.entryIds?.map((id) => {
                  const entry = entries.find((item) => item.id === id)
                  return entry ? <AnswerMeta key={id} entry={entry} /> : null
                })}
                {message.kind === "insufficient" ? (
                  <div className="mt-3 space-y-2">
                    <button
                      type="button"
                      onClick={() => askLocals(message.question || "")}
                      className="rounded-full bg-terra px-3 py-2 text-sm font-semibold text-white"
                    >
                      Спросить местных
                    </button>
                    {message.closestId ? (
                      <button
                        type="button"
                        onClick={() => openSituation(message.closestId)}
                        className="block text-left text-sm font-semibold text-ink underline decoration-line underline-offset-4"
                      >
                        Ближайшая запись есть, но я не выдаю её за ответ
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </article>
            ),
          )}
          {pending ? (
            <p className="rounded-3xl bg-card px-4 py-3 text-sm text-muted">Сверяюсь с записями жителей…</p>
          ) : null}
          <div ref={endRef} />
        </div>
      </div>

      <div className="shrink-0 border-t border-line bg-paper px-3 pt-2 pb-2">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
          {chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => sendQuestion(chip)}
              className="shrink-0 rounded-full bg-card px-3 py-1.5 text-left text-xs font-medium text-ink ring-1 ring-line"
            >
              {chip}
            </button>
          ))}
        </div>
        <div className="flex items-end gap-2">
          <textarea
            rows={2}
            value={chatDraft}
            onChange={(event) => setChatDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault()
                submit()
              }
            }}
            placeholder="Что случилось?"
            className="max-h-28 min-h-12 flex-1 resize-none rounded-2xl border border-line bg-card px-3 py-2 text-sm outline-none focus:border-terra"
          />
          <button
            type="button"
            onClick={submit}
            disabled={pending || !chatDraft.trim()}
            className="rounded-full bg-terra px-4 py-3 text-sm font-semibold text-white disabled:opacity-40"
          >
            Ответ
          </button>
        </div>
        <p className="px-1 pt-1 text-[11px] text-muted">
          {modelConfigured()
            ? "Модель пересказывает только найденные записи этого города."
            : "Ключ модели не задан: ответ собирается прямо из базы, без догадок."}
        </p>
      </div>
    </div>
  )
}
