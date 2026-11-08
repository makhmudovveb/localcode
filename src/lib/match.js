const STOP = new Set([
  "это",
  "как",
  "что",
  "меня",
  "мне",
  "вас",
  "вам",
  "для",
  "или",
  "при",
  "уже",
  "еще",
  "только",
  "если",
  "когда",
  "надо",
  "нужно",
  "можно",
  "они",
  "она",
  "его",
  "мой",
  "моя",
  "просто",
  "очень",
  "пока",
  "тут",
  "там",
  "все",
  "без",
  "про",
  "ли",
  "бы",
  "же",
  "нет",
  "делать",
  "сделать",
  "этот",
  "эта",
  "быть",
  "было",
  "будет",
  "тебя",
  "себя",
  "ваш",
  "ваша",
  "после",
  "перед",
  "тоже",
  "также",
  "здесь",
  "туда",
  "меня",
])

export function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[^a-zа-я0-9\s]/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export function tokens(value) {
  return normalize(value)
    .split(" ")
    .filter((word) => word.length >= 4 && !STOP.has(word))
}

function loose(left, right) {
  if (left === right) return true
  if (left.length < 4 || right.length < 4) return false
  return left.slice(0, 4) === right.slice(0, 4)
}

export function rankEntries(question, entries) {
  const q = normalize(question)
  const qTokens = tokens(question)

  return entries
    .map((entry) => {
      const blob = normalize(
        [
          entry.situation,
          entry.topic,
          entry.what_it_really_means,
          entry.what_to_do,
          ...(entry.keywords || []),
        ].join(" "),
      )
      const blobTokens = tokens(blob)
      let score = 0

      for (const token of qTokens) {
        if (blobTokens.includes(token)) score += 2
        else if (blobTokens.some((item) => loose(token, item))) score += 1
      }

      for (const raw of entry.keywords || []) {
        const keyword = normalize(raw)
        if (!keyword) continue
        if (keyword.includes(" ")) {
          if (q.includes(keyword)) score += 6
        } else if (qTokens.some((token) => token === keyword || loose(token, keyword))) {
          score += 5
        }
      }

      return { entry, score }
    })
    .sort((a, b) => b.score - a.score)
}

export function selectMatches(question, entries) {
  const ranked = rankEntries(question, entries).filter((item) => item.score >= 7)
  if (!ranked.length) return []
  const top = [ranked[0].entry]
  const second = ranked[1]
  if (second && second.score >= ranked[0].score * 0.75) top.push(second.entry)
  return top
}

export function confidenceOf(entry) {
  const count = entry.local_confirmations
  if (count >= 90) return { level: "high", label: "Высокая" }
  if (count >= 60) return { level: "mid", label: "Средняя" }
  return { level: "low", label: "Пока низкая" }
}

export function composeReply(matches, region) {
  const [first, second] = matches
  const chunks = [
    `По записям жителей — ${region.city}. ${first.what_it_really_means}`,
    first.what_to_do,
    `Этого лучше избегать: ${first.what_not_to_do}`,
    `Фраза, которая звучит спокойно: «${first.example_phrase}»`,
  ]
  if (second) {
    chunks.push(
      `Рядом в базе есть ещё ситуация: «${second.situation}» ${second.what_it_really_means}`,
    )
  }
  return chunks.join("\n\n")
}

export const INSUFFICIENT =
  "Данных по этой ситуации пока мало. Я не буду додумывать. Спросите людей, которые здесь живут: они видят разницу между семьями лучше любой общей статьи."
