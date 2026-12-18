const STORAGE_KEY = 'reading_progress_v1'
const CHANGE_EVENT = 'reading-history-updated'
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000

const MIN_PROGRESS = 0.05
const FINISHED_PROGRESS = 0.95

export type ReadingEntry = {
  progress: number
  timestamp: number
}

export type ReadingHistory = Record<string, ReadingEntry>

export const EMPTY_HISTORY: ReadingHistory = {}

export const isFinished = (entry?: ReadingEntry) =>
  entry !== undefined && entry.progress >= FINISHED_PROGRESS

export const isInProgress = (entry?: ReadingEntry) =>
  entry !== undefined && entry.progress >= MIN_PROGRESS && entry.progress < FINISHED_PROGRESS

const isReadingEntry = (value: unknown): value is ReadingEntry =>
  typeof value === 'object' &&
  value !== null &&
  typeof Reflect.get(value, 'progress') === 'number' &&
  typeof Reflect.get(value, 'timestamp') === 'number'

const parseHistory = (raw: string | null): ReadingHistory => {
  if (!raw) return EMPTY_HISTORY
  try {
    const parsed = JSON.parse(raw) as unknown
    if (typeof parsed !== 'object' || parsed === null) return EMPTY_HISTORY
    return Object.fromEntries(
      Object.entries(parsed).filter((item): item is [string, ReadingEntry] =>
        isReadingEntry(item[1])
      )
    )
  } catch {
    return EMPTY_HISTORY
  }
}

let cachedRaw: string | null = null
let cachedHistory = EMPTY_HISTORY

/** Returns the same object until the stored value changes, as useSyncExternalStore needs. */
export const getReadingHistory = (): ReadingHistory => {
  let raw: string | null = null
  try {
    raw = globalThis.localStorage.getItem(STORAGE_KEY)
  } catch {
    // Storage can be disabled
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw
    cachedHistory = parseHistory(raw)
  }
  return cachedHistory
}

const writeHistory = (history: ReadingHistory) => {
  try {
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
    globalThis.dispatchEvent(new Event(CHANGE_EVENT))
  } catch {
    // Storage can be full or disabled
  }
}

export const subscribeToReadingHistory = (onChange: () => void) => {
  globalThis.addEventListener(CHANGE_EVENT, onChange)
  globalThis.addEventListener('storage', onChange)
  return () => {
    globalThis.removeEventListener(CHANGE_EVENT, onChange)
    globalThis.removeEventListener('storage', onChange)
  }
}

export const saveReadingProgress = (postId: string, progress: number) => {
  const history = getReadingHistory()
  // Scrolling back up, or opening a finished article again, keeps the furthest point
  const furthest = Math.max(progress, history[postId]?.progress ?? 0)
  if (furthest < MIN_PROGRESS) return

  const now = Date.now()
  const kept = Object.entries(history).filter(
    ([, entry]) => isFinished(entry) || entry.timestamp >= now - MAX_AGE_MS
  )
  writeHistory({
    ...Object.fromEntries(kept),
    [postId]: { progress: furthest, timestamp: now }
  })
}

export const removeFromReadingHistory = (postId: string) => {
  writeHistory(
    Object.fromEntries(Object.entries(getReadingHistory()).filter(([id]) => id !== postId))
  )
}
