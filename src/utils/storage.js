const STORAGE_KEY = 'typingarena-results-v1'

export function getResults() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

export function saveResult(result) {
  const results = [result, ...getResults()].slice(0, 50)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(results))
  return results
}

export function clearResults() {
  localStorage.removeItem(STORAGE_KEY)
}