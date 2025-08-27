"use client"

interface SearchHighlighterProps {
  text: string
  searchTerm: string
  className?: string
}

export function SearchHighlighter({ text, searchTerm, className = "" }: SearchHighlighterProps) {
  if (!searchTerm || !text) {
    return <span className={className}>{text}</span>
  }

  const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi")
  const parts = text.split(regex)

  return (
    <span className={className}>
      {parts.map((part, index) =>
        regex.test(part) ? (
          <mark key={index} className="bg-yellow-200 dark:bg-yellow-900/50 px-0.5 rounded">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </span>
  )
}