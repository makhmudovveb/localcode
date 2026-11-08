import { ChatPane } from "./components/ChatPane.jsx"
import { ForumPane } from "./components/ForumPane.jsx"
import { RegionSelect } from "./components/RegionSelect.jsx"
import { SituationDetail } from "./components/SituationDetail.jsx"
import { Situations } from "./components/Situations.jsx"
import { AppProvider, useApp } from "./state.jsx"

const TABS = [
  { id: "situations", label: "Ситуации" },
  { id: "chat", label: "Чат" },
  { id: "forum", label: "Местные" },
]

export default function App() {
  return (
    <AppProvider>
      <div className="flex min-h-dvh justify-center md:items-center md:py-6">
        <div className="flex h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-paper md:h-[860px] md:max-h-[calc(100dvh-3rem)] md:rounded-[2rem] md:shadow-[0_24px_80px_rgba(40,28,16,0.18)] md:ring-1 md:ring-black/5">
          <Phone />
        </div>
      </div>
    </AppProvider>
  )
}

function Phone() {
  const { region, tab, openId, goTab, clearRegion } = useApp()
  if (!region) return <RegionSelect />

  return (
    <>
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 pt-[max(0.9rem,env(safe-area-inset-top))] pb-3">
        <div>
          <p className="font-serif text-lg leading-none text-ink">LocalCode</p>
          <p className="mt-1 text-sm text-muted">
            {region.city} · {region.country}
          </p>
        </div>
        <button
          type="button"
          onClick={clearRegion}
          className="rounded-full bg-card px-3 py-1.5 text-sm font-semibold text-ink ring-1 ring-line"
        >
          Сменить
        </button>
      </header>
      <main className="min-h-0 flex-1 overflow-hidden">
        {tab === "chat" ? (
          <ChatPane />
        ) : (
          <div className="h-full overflow-y-auto">
            {tab === "forum" ? <ForumPane /> : openId ? <SituationDetail key={openId} /> : <Situations />}
          </div>
        )}
      </main>
      <nav className="grid shrink-0 grid-cols-3 border-t border-line bg-card pb-[max(0.4rem,env(safe-area-inset-bottom))]">
        {TABS.map((item) => {
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => goTab(item.id)}
              className={`py-3 text-sm font-semibold ${active ? "text-terra" : "text-muted"}`}
            >
              {item.label}
            </button>
          )
        })}
      </nav>
    </>
  )
}
