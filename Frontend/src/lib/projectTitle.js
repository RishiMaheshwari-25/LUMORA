const FILLER = /^((please|can you|i want( to)?|build|create|make|design|generate|a|an|the|me)\s+)+/i

// "Build a modern landing page for a coffee shop" -> "Modern landing page for a"
export function projectTitle(prompt, maxWords = 5, maxChars = 48) {
  const clean = prompt.trim().replace(/\s+/g, ' ')
  const words = (clean.replace(FILLER, '') || clean).split(' ').slice(0, maxWords)
  const title = words.join(' ').slice(0, maxChars).replace(/[\s.,:;!?-]+$/, '')
  return title ? title[0].toUpperCase() + title.slice(1) : 'Untitled project'
}
