'use client'

import { useState } from 'react'
import { FiChevronDown, FiChevronUp, FiFileText } from 'react-icons/fi'

interface Source {
  title: string
  excerpt: string
  page?: number
}

interface SourceCardProps {
  sources: Source[]
}

export default function SourceCard({ sources }: SourceCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <div className="border border-slate-700 rounded-lg bg-slate-900/50">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-slate-800/50 transition-colors"
      >
        <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
          <FiFileText className="text-blue-400" />
          <span>{sources.length} {sources.length === 1 ? 'Source' : 'Sources'}</span>
        </div>
        {isExpanded ? (
          <FiChevronUp className="text-slate-400" />
        ) : (
          <FiChevronDown className="text-slate-400" />
        )}
      </button>

      {isExpanded && (
        <div className="border-t border-slate-700 p-4 space-y-3">
          {sources.map((source, index) => (
            <div key={index} className="p-3 bg-slate-800/50 rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <div className="font-medium text-white text-sm">{source.title}</div>
                {source.page && (
                  <div className="text-xs text-slate-400 ml-2">Page {source.page}</div>
                )}
              </div>
              <div className="text-sm text-slate-400 leading-relaxed">
                {source.excerpt}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
