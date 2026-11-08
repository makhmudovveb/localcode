import { createContext, useContext, useMemo, useState } from "react"
import forumSeed from "./data/forum.json"
import knowledge from "./data/knowledge.json"
import { askRegion } from "./lib/llm.js"

const AppState = createContext(null)

export function useApp() {
  const value = useContext(AppState)
  if (!value) throw new Error("useApp вне провайдера")
  return value
}

export function AppProvider({ children }) {
  const [region, setRegion] = useState(null)
  const [tab, setTab] = useState("situations")
  const [openId, setOpenId] = useState(null)
  const [chats, setChats] = useState({})
  const [pending, setPending] = useState(false)
  const [votes, setVotes] = useState({})
  const [threads, setThreads] = useState(forumSeed)
  const [chatDraft, setChatDraft] = useState("")
  const [forumDraft, setForumDraft] = useState("")

  const entries = useMemo(() => {
    if (!region) return []
    return knowledge.filter(
      (entry) => entry.country === region.country && entry.city === region.city,
    )
  }, [region])

  const chatKey = region ? `${region.country}:${region.city}` : ""
  const messages = chats[chatKey] || []

  function chooseRegion(next) {
    setRegion(next)
    setTab("situations")
    setOpenId(null)
    setChatDraft("")
  }

  function goTab(next) {
    setTab(next)
    setOpenId(null)
  }

  function openSituation(id) {
    setOpenId(id)
    setTab("situations")
  }

  function askInChat(text) {
    setChatDraft(text)
    setTab("chat")
    setOpenId(null)
  }

  function askLocals(text) {
    setForumDraft(text)
    setTab("forum")
    setOpenId(null)
  }

  async function sendQuestion(text) {
    const question = text.trim()
    if (!question || pending || !region) return
    const key = `${region.country}:${region.city}`
    const snapshot = entries
    const where = region
    const userMsg = { id: crypto.randomUUID(), role: "user", text: question }
    setChats((prev) => ({ ...prev, [key]: [...(prev[key] || []), userMsg] }))
    setChatDraft("")
    setPending(true)
    try {
      const result = await askRegion({ question, entries: snapshot, region: where })
      const assistant = {
        id: crypto.randomUUID(),
        role: "assistant",
        ...result,
        question,
      }
      setChats((prev) => ({ ...prev, [key]: [...(prev[key] || []), assistant] }))
    } finally {
      setPending(false)
    }
  }

  function toggleVote(answerId, direction) {
    setVotes((prev) => {
      const next = { ...prev }
      if (next[answerId] === direction) delete next[answerId]
      else next[answerId] = direction
      return next
    })
  }

  function postQuestion(text) {
    const question = text.trim()
    if (!question || !region) return
    setThreads((prev) => [
      {
        id: crypto.randomUUID(),
        country: region.country,
        city: region.city,
        topic: "Свой вопрос",
        question,
        answers: [],
        mine: true,
      },
      ...prev,
    ])
    setForumDraft("")
  }

  const value = {
    region,
    entries,
    tab,
    openId,
    messages,
    pending,
    votes,
    threads,
    chatDraft,
    forumDraft,
    setChatDraft,
    setForumDraft,
    chooseRegion,
    clearRegion: () => setRegion(null),
    goTab,
    openSituation,
    closeSituation: () => setOpenId(null),
    askInChat,
    askLocals,
    sendQuestion,
    toggleVote,
    postQuestion,
  }

  return <AppState.Provider value={value}>{children}</AppState.Provider>
}
