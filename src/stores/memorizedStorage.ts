// github.io is shared by every site of the same owner, so the key names this site.
const key = 'bjcp-written-mock-exam:memorized'
const version = 1

/**
 * The question_id of every memorized question. Data it does not recognize counts as no record;
 * undefined means the browser refused to read.
 */
export function loadMemorized(): string[] | undefined {
  let text: string | null
  try {
    text = localStorage.getItem(key)
  } catch {
    return undefined
  }
  try {
    const saved = JSON.parse(text ?? 'null')
    const ids: unknown = saved?.version === version ? saved.question_ids : undefined
    return Array.isArray(ids) && ids.every((id) => typeof id === 'string') ? ids : []
  } catch {
    return []
  }
}

/** False when storage is blocked or full. */
export function saveMemorized(questionIds: readonly string[]): boolean {
  try {
    localStorage.setItem(key, JSON.stringify({ version, question_ids: questionIds }))
    return true
  } catch {
    return false
  }
}

/** Calls back when another tab saves. The key is null when it clears all storage. */
export function onMemorizedSaved(callback: () => void) {
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) callback()
  })
}
