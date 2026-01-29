'use client'

import { FiFile, FiTrash2 } from 'react-icons/fi'

export interface Document {
  fileName: string
  fileType: string
  status: string
  uploadDate?: string
  pageCount?: number
}

interface DocumentGridProps {
  documents: Document[]
  onDelete: (fileName: string) => void
  deleting?: string | null
}

export default function DocumentGrid({ documents, onDelete, deleting }: DocumentGridProps) {
  if (documents.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        <FiFile className="text-5xl mx-auto mb-4 text-slate-600" />
        <p className="text-lg">No documents uploaded yet</p>
        <p className="text-sm mt-2">Upload PDF files to get started</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm font-medium text-slate-300">
          {documents.length} {documents.length === 1 ? 'Document' : 'Documents'}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {documents.map((doc, index) => (
          <div
            key={index}
            className="p-4 bg-slate-800 border border-slate-700 rounded-lg hover:border-slate-600 transition-colors"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center flex-shrink-0">
                  <FiFile className="text-blue-400 text-lg" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-white text-sm truncate">
                    {doc.fileName}
                  </div>
                  <div className="text-xs text-slate-400 uppercase">
                    {doc.fileType}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-700">
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <span
                  className={`px-2 py-1 rounded ${
                    doc.status === 'active'
                      ? 'bg-green-500/10 text-green-400'
                      : 'bg-slate-700 text-slate-400'
                  }`}
                >
                  {doc.status}
                </span>
              </div>
              <button
                onClick={() => onDelete(doc.fileName)}
                disabled={deleting === doc.fileName}
                className="p-1.5 hover:bg-slate-700 rounded transition-colors text-slate-400 hover:text-red-400 disabled:opacity-50"
                title="Delete document"
              >
                <FiTrash2 className="text-sm" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
