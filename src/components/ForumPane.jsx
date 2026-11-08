import { useApp } from "../state.jsx"

export function ForumPane() {
  const { region, threads, votes, toggleVote, forumDraft, setForumDraft, postQuestion } = useApp()
  const visible = threads
    .filter((thread) => thread.country === region.country)
    .sort((a, b) => Number(b.city === region.city) - Number(a.city === region.city))

  return (
    <div className="px-4 pt-4 pb-8">
      <p className="font-serif text-2xl leading-tight text-ink">Спросить тех, кто здесь живёт</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Макет форума. Голоса и ваш вопрос живут только в памяти этой вкладки. Бейдж стоит у тех,
        кого в настоящей версии уже проверили.
      </p>

      <form
        className="mt-4 rounded-3xl border border-line bg-card p-3"
        onSubmit={(event) => {
          event.preventDefault()
          postQuestion(forumDraft)
        }}
      >
        <label className="text-xs font-semibold tracking-wide text-muted uppercase" htmlFor="forum-q">
          Ваш вопрос для {region.city}
        </label>
        <textarea
          id="forum-q"
          rows={3}
          value={forumDraft}
          onChange={(event) => setForumDraft(event.target.value)}
          placeholder="Опишите ситуацию, без имён и адресов"
          className="mt-2 w-full resize-none rounded-2xl border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-terra"
        />
        <button
          type="submit"
          disabled={!forumDraft.trim()}
          className="mt-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper disabled:opacity-40"
        >
          Опубликовать
        </button>
      </form>

      <div className="mt-4 space-y-3">
        {visible.map((thread) => (
          <article key={thread.id} className="rounded-3xl border border-line bg-card px-4 py-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <span className="font-semibold text-ink">{thread.city}</span>
              <span>{thread.topic}</span>
              {thread.mine ? <span className="text-terra">ваш вопрос</span> : null}
              {thread.city !== region.city ? <span>другой город</span> : null}
            </div>
            <h3 className="mt-2 font-serif text-lg leading-snug text-ink">{thread.question}</h3>
            <div className="mt-3 space-y-3">
              {thread.answers.length ? (
                thread.answers.map((answer) => {
                  const vote = votes[answer.id]
                  const up = answer.up + (vote === "up" ? 1 : 0)
                  const down = answer.down + (vote === "down" ? 1 : 0)
                  return (
                    <div key={answer.id} className="rounded-2xl bg-paper px-3 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-ink">{answer.name}</p>
                        {answer.verified ? (
                          <span className="rounded-full bg-sage/15 px-2 py-0.5 text-[11px] font-semibold text-sage">
                            Верифицированный местный
                          </span>
                        ) : (
                          <span className="text-[11px] text-muted">без проверки</span>
                        )}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-ink">{answer.text}</p>
                      <div className="mt-2 flex gap-2">
                        <VoteButton
                          label={`Полезно, ${up}`}
                          pressed={vote === "up"}
                          onClick={() => toggleVote(answer.id, "up")}
                        />
                        <VoteButton
                          label={`Мимо, ${down}`}
                          pressed={vote === "down"}
                          onClick={() => toggleVote(answer.id, "down")}
                        />
                      </div>
                    </div>
                  )
                })
              ) : (
                <p className="text-sm text-muted">
                  Пока без ответов. В рабочей версии сюда пишут жители с проверкой города.
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

function VoteButton({ label, pressed, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        pressed ? "bg-ink text-paper" : "bg-card text-ink ring-1 ring-line"
      }`}
    >
      {label}
    </button>
  )
}
