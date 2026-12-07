export function calculateStats(typed, target, elapsedSeconds) {
  let correct = 0
  for (let i = 0; i < typed.length; i += 1) {
    if (typed[i] === target[i]) correct += 1
  }

  const incorrect = typed.length - correct
  const minutes = Math.max(elapsedSeconds, 1) / 60
  const wpm = Math.round((correct / 5) / minutes)
  const accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 100

  return {
    wpm: Math.max(0, wpm),
    accuracy,
    correct,
    incorrect,
    characters: typed.length,
  }
}