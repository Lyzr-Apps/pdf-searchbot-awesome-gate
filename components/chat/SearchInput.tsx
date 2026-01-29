'use client'

import { useState } from 'react'
import { FiSearch } from 'react-icons/fi'

interface SearchInputProps {
  onSearch: (query: string) => void
  disabled?: boolean
}

export default function SearchInput({ onSearch, disabled }: SearchInputProps) {
  const [query, setQuery] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim() && !disabled) {
      onSearch(query.trim())
      setQuery('')
    }
  }

  return (
    <div className="border-t border-slate-800 bg-slate-900 p-4">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask a question about your documents..."
            disabled={disabled}
            className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={!query.trim() || disabled}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
          >
            <FiSearch />
            <span>Search</span>
          </button>
        </div>
      </form>
    </div>
  )
}
