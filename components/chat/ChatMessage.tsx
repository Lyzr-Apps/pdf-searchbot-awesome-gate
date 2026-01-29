'use client'

import { FiUser, FiCpu } from 'react-icons/fi'
import SourceCard from './SourceCard'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  sources?: Array<{
    title: string
    excerpt: string
    page?: number
  }>
}

interface ChatMessageProps {
  message: ChatMessage
}

function formatContent(content: string) {
  // Split by newlines and handle basic formatting
  const lines = content.split('\n')
  const elements: JSX.Element[] = []
  let currentList: string[] = []
  let currentListType: 'ul' | 'ol' | null = null

  const flushList = () => {
    if (currentList.length > 0 && currentListType) {
      const ListTag = currentListType
      elements.push(
        <ListTag key={elements.length} className="text-white list-disc pl-5 mb-4 space-y-1">
          {currentList.map((item, idx) => (
            <li key={idx} className="text-white">{item}</li>
          ))}
        </ListTag>
      )
      currentList = []
      currentListType = null
    }
  }

  lines.forEach((line, idx) => {
    // Check for numbered list
    const olMatch = line.match(/^(\d+)\.\s+(.+)$/)
    if (olMatch) {
      if (currentListType !== 'ol') {
        flushList()
        currentListType = 'ol'
      }
      currentList.push(olMatch[2])
      return
    }

    // Check for bullet list
    const ulMatch = line.match(/^[-*]\s+(.+)$/)
    if (ulMatch) {
      if (currentListType !== 'ul') {
        flushList()
        currentListType = 'ul'
      }
      currentList.push(ulMatch[1])
      return
    }

    // Not a list item, flush any pending list
    flushList()

    // Empty line
    if (line.trim() === '') {
      elements.push(<div key={`space-${idx}`} className="h-2" />)
      return
    }

    // Regular paragraph
    elements.push(
      <p key={idx} className="text-white leading-relaxed mb-4">
        {line}
      </p>
    )
  })

  // Flush any remaining list
  flushList()

  return elements
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex gap-4 p-6 ${isUser ? 'bg-slate-900' : 'bg-slate-800/50'}`}>
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
        isUser ? 'bg-blue-600' : 'bg-slate-700'
      }`}>
        {isUser ? <FiUser className="text-white" /> : <FiCpu className="text-blue-400" />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-slate-400 mb-2">
          {isUser ? 'You' : 'Knowledge Assistant'}
        </div>

        <div className="prose prose-invert prose-sm max-w-none">
          {formatContent(message.content)}
        </div>

        {message.sources && message.sources.length > 0 && (
          <div className="mt-4">
            <SourceCard sources={message.sources} />
          </div>
        )}
      </div>
    </div>
  )
}
