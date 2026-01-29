'use client'

import { FiClock } from 'react-icons/fi'
import type { ChatHistory } from './Sidebar'

interface SearchHistoryProps {
  history: ChatHistory[]
  currentChatId: string | null
  onSelectChat: (chatId: string) => void
}

export default function SearchHistory({ history, currentChatId, onSelectChat }: SearchHistoryProps) {
  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  if (history.length === 0) {
    return (
      <div className="p-4 text-slate-500 text-sm">
        No search history yet
      </div>
    )
  }

  return (
    <div className="p-2">
      <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
        Recent Searches
      </div>
      <div className="space-y-1">
        {history.map((chat) => (
          <button
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
              currentChatId === chat.id
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <div className="font-medium text-sm truncate">{chat.title}</div>
            <div className="flex items-center gap-1 mt-1 text-xs text-slate-500">
              <FiClock />
              <span>{formatTimestamp(chat.timestamp)}</span>
            </div>
            <div className="text-xs text-slate-600 truncate mt-1">{chat.preview}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
