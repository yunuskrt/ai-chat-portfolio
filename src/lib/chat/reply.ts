export type ReplySegment = { kind: 'text' | 'bold' | 'code'; text: string }

// A marker must touch its text, so markers never count as separate words
const MARKUP = /\*\*(\S(?:.*?\S)?)\*\*|`(\S(?:[^`]*?\S)?)`/g
const WORD = /\S+/g

export const parseReply = (text: string): ReplySegment[] => {
  const segments: ReplySegment[] = []
  let cursor = 0
  for (const match of text.matchAll(MARKUP)) {
    if (match.index > cursor) {
      segments.push({ kind: 'text', text: text.slice(cursor, match.index) })
    }
    segments.push(
      match[1] !== undefined
        ? { kind: 'bold', text: match[1] }
        : { kind: 'code', text: match[2] },
    )
    cursor = match.index + match[0].length
  }
  if (cursor < text.length) {
    segments.push({ kind: 'text', text: text.slice(cursor) })
  }
  return segments
}

export const toPlainText = (segments: ReplySegment[]) =>
  segments.map((segment) => segment.text).join('')

const endOfWord = (text: string, count: number): number | null => {
  let seen = 0
  for (const match of text.matchAll(WORD)) {
    seen += 1
    if (seen === count) return match.index + match[0].length
  }
  return null
}

export const takeWords = (
  segments: ReplySegment[],
  count: number,
): ReplySegment[] => {
  if (count <= 0) return []
  const end = endOfWord(toPlainText(segments), count)
  if (end === null) return segments
  const taken: ReplySegment[] = []
  let start = 0
  for (const segment of segments) {
    if (start >= end) break
    const length = Math.min(segment.text.length, end - start)
    taken.push(
      length === segment.text.length
        ? segment
        : { ...segment, text: segment.text.slice(0, length) },
    )
    start += segment.text.length
  }
  return taken
}
