import { composeReply, INSUFFICIENT, selectMatches } from "./match.js"

export function buildSystemPrompt(region, entries) {
  const knowledge = entries.map((entry) => ({
    id: entry.id,
    topic: entry.topic,
    situation: entry.situation,
    what_it_really_means: entry.what_it_really_means,
    what_to_do: entry.what_to_do,
    what_not_to_do: entry.what_not_to_do,
    example_phrase: entry.example_phrase,
    local_confirmations: entry.local_confirmations,
    variations: entry.variations,
  }))

  return `Ты LocalCode, спутник туриста. Объясняешь неписаные правила только по базе знаний выбранного региона.

Регион пользователя: ${region.country}, ${region.city}.

Жёсткие правила:
- Используй только записи KNOWLEDGE ниже. Не добавляй факты из общих знаний, даже если они кажутся очевидными.
- Если ни одна запись не отвечает на вопрос, поставь enough_data в false. Не угадывай и не сглаживай пробел общими советами.
- Не морализируй, не стыди и не пиши «вы обязаны». Тон тёплый, короткий, на «вы».
- Не придумывай число подтверждений. Интерфейс сам покажет источник, уверенность и оговорку. В тексте не пиши заголовок «источник».
- Если у записи есть variations, передай одной фразой, что это зависит от семьи, возраста или района.
- Пиши по-русски.

Верни только JSON без markdown:
{"enough_data": true, "used_ids": ["id"], "reply": "текст"}

reply: 2–4 коротких абзаца. Сначала что это обычно значит здесь, потом что сделать и чего не делать, в конце пример фразы в кавычках «».
Если enough_data false, reply должен начинаться ровно с фразы «Данных по этой ситуации пока мало» и предлагать спросить местных.

KNOWLEDGE:
${JSON.stringify(knowledge)}`
}

function parseModelJson(text) {
  const source = String(text || "").trim()
  const start = source.indexOf("{")
  const end = source.lastIndexOf("}")
  if (start < 0 || end <= start) throw new Error("В ответе модели нет JSON")
  return JSON.parse(source.slice(start, end + 1))
}

async function callModel(question, entries, region) {
  const base = (import.meta.env.VITE_LLM_BASE_URL || "https://api.openai.com/v1").replace(
    /\/$/,
    "",
  )
  const model = import.meta.env.VITE_LLM_MODEL || "gpt-4o-mini"
  const response = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${import.meta.env.VITE_LLM_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: 700,
      messages: [
        { role: "system", content: buildSystemPrompt(region, entries) },
        { role: "user", content: question },
      ],
    }),
  })

  if (!response.ok) throw new Error(`Модель ответила ${response.status}`)
  const data = await response.json()
  const text = data.choices?.[0]?.message?.content || ""
  return parseModelJson(text)
}

export async function askRegion({ question, entries, region }) {
  const matches = selectMatches(question, entries)

  if (!matches.length) {
    return {
      kind: "insufficient",
      text: INSUFFICIENT,
      entryIds: [],
      source: "base",
    }
  }

  const key = import.meta.env.VITE_LLM_API_KEY
  if (!key) {
    return {
      kind: "answer",
      text: composeReply(matches, region),
      entryIds: matches.map((entry) => entry.id),
      source: "base",
    }
  }

  try {
    const parsed = await callModel(question, matches, region)
    if (!parsed || parsed.enough_data === false) {
      return {
        kind: "insufficient",
        text: INSUFFICIENT,
        entryIds: [],
        closestId: matches[0].id,
        source: "llm",
      }
    }

    const usedIds = Array.isArray(parsed.used_ids) ? parsed.used_ids : []
    const used = matches.filter((entry) => usedIds.includes(entry.id))
    const chosen = used.length ? used : matches
    const reply = String(parsed.reply || "").trim()

    return {
      kind: "answer",
      text: reply || composeReply(chosen, region),
      entryIds: chosen.map((entry) => entry.id),
      source: "llm",
    }
  } catch {
    return {
      kind: "answer",
      text: composeReply(matches, region),
      entryIds: matches.map((entry) => entry.id),
      source: "base",
      note: "Модель сейчас недоступна, поэтому текст собран прямо из записей этого города.",
    }
  }
}

export function modelConfigured() {
  return Boolean(import.meta.env.VITE_LLM_API_KEY)
}
