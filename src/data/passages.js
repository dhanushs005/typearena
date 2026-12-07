export const passages = {
  Easy: [
    'The sun was warm and the sky was clear. We walked down the quiet street and stopped to watch a small bird near the old stone wall.',
    'A good day often starts with a simple plan. Make a cup of tea, open the window, and take a few minutes to enjoy the morning.',
    'Learning something new takes time. Practice a little every day, stay curious, and remember that small steps can lead to big changes.',
  ],
  Medium: [
    'Good design is not simply about making things look attractive. It is about helping people understand information, complete tasks, and feel confident while using a product.',
    'A developer spends much of the day solving problems. The best solution is not always the most complicated one; clarity, consistency, and careful testing matter just as much.',
    'Technology changes quickly, but the ability to learn remains valuable. Build useful things, ask thoughtful questions, and improve your work through feedback.',
  ],
  Hard: [
    'Although progress can appear unpredictable, deliberate practice creates measurable improvement. Review mistakes, identify recurring patterns, and adjust your approach instead of repeating the same habits.',
    'Reliable software depends on more than clever implementation: accessibility, performance, maintainability, and thoughtful error handling all contribute to a better experience.',
    'When requirements are ambiguous, clarify the intended outcome before choosing a technical solution. A short conversation can prevent hours of unnecessary rework.',
  ],
  Code: [
    'const greet = (name) => { return `Hello, ${name}!`; };',
    'function getAverage(numbers) { return numbers.reduce((sum, value) => sum + value, 0) / numbers.length; }',
    'const isValid = user => Boolean(user && user.email && user.email.includes("@"));',
  ],
}

export function getRandomPassage(level = 'Medium') {
  const list = passages[level] || passages.Medium
  return list[Math.floor(Math.random() * list.length)]
}