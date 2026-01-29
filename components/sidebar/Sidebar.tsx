'use client'

import { useState } from 'react'
import { FiPlus, FiFolder, FiSearch } from 'react-icons/fi'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import SearchHistory from './SearchHistory'

export interface ChatHistory {
  id: string
  title: string
  timestamp: number
  preview: string
}

interface SidebarProps {
  onNewSearch: () => void
  chatHistory: ChatHistory[]
  currentChatId: string | null
  onSelectChat: (chatId: string) => void
}

export default function Sidebar({ onNewSearch, chatHistory, currentChatId, onSelectChat }: SidebarProps) {
  const pathname = usePathname()

  return (
    <div className="w-60 bg-slate-900 border-r border-slate-800 flex flex-col h-screen">
      {/* Logo */}
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center gap-2 text-white">
          <FiSearch className="text-blue-500 text-xl" />
          <span className="font-semibold text-lg">Knowledge Search</span>
        </div>
      </div>

      {/* New Search Button */}
      <div className="p-4">
        <button
          onClick={onNewSearch}
          className="w-full flex items-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          <FiPlus className="text-lg" />
          <span className="font-medium">New Search</span>
        </button>
      </div>

      {/* Search History */}
      <div className="flex-1 overflow-y-auto">
        <SearchHistory
          history={chatHistory}
          currentChatId={currentChatId}
          onSelectChat={onSelectChat}
        />
      </div>

      {/* Manage Knowledge Link */}
      <div className="p-4 border-t border-slate-800">
        <Link
          href="/knowledge"
          className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors ${
            pathname === '/knowledge'
              ? 'bg-slate-800 text-blue-400'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <FiFolder className="text-lg" />
          <span className="font-medium">Manage Knowledge</span>
        </Link>
      </div>
    </div>
  )
}
