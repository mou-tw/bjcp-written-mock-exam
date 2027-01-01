// github.io is shared by every site of the same owner, so the key names this site.
const key = 'bjcp-written-mock-exam:memorized'
const version = 1

/** The question_id of every memorized question. Data it cannot read counts as no record. */
export function loadMemorized(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
    const ids: unknown = saved?.version === version ? saved.question_ids : undefined
    return Array.isArray(ids) && ids.every((id) => typeof id === 'string') ? ids : []
  } catch {
    return []
  }
}

/** Without storage the marks last until the page is closed. */
export function saveMemorized(questionIds: readonly string[]) {
  try {
    localStorage.setItem(key, JSON.stringify({ version, question_ids: questionIds }))
  } catch {
    // Blocked or full: studying goes on.
  }
}
