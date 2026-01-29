'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { FiArrowLeft, FiRefreshCw } from 'react-icons/fi'
import UploadZone from '@/components/knowledge/UploadZone'
import DocumentGrid, { Document } from '@/components/knowledge/DocumentGrid'

const RAG_ID = '697b75befd1daac38e53b476'

export default function KnowledgePage() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const loadDocuments = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`/api/rag?ragId=${encodeURIComponent(RAG_ID)}`)
      const data = await response.json()

      if (data.success) {
        setDocuments(data.documents || [])
      } else {
        setError(data.error || 'Failed to load documents')
      }
    } catch (err) {
      console.error('Failed to load documents:', err)
      setError('Network error while loading documents')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDocuments()
  }, [])

  const handleUpload = async (files: File[]) => {
    setUploading(true)
    setError(null)
    setSuccess(null)

    let successCount = 0
    let failCount = 0

    for (const file of files) {
      try {
        const formData = new FormData()
        formData.append('ragId', RAG_ID)
        formData.append('file', file)

        const response = await fetch('/api/rag', {
          method: 'POST',
          body: formData,
        })

        const data = await response.json()

        if (data.success) {
          successCount++
        } else {
          failCount++
          console.error(`Failed to upload ${file.name}:`, data.error)
        }
      } catch (err) {
        failCount++
        console.error(`Error uploading ${file.name}:`, err)
      }
    }

    setUploading(false)

    if (successCount > 0) {
      setSuccess(`Successfully uploaded ${successCount} ${successCount === 1 ? 'file' : 'files'}`)
      loadDocuments() // Reload documents
    }

    if (failCount > 0) {
      setError(`Failed to upload ${failCount} ${failCount === 1 ? 'file' : 'files'}`)
    }

    // Clear success message after 5 seconds
    if (successCount > 0) {
      setTimeout(() => setSuccess(null), 5000)
    }
  }

  const handleDelete = async (fileName: string) => {
    if (!confirm(`Are you sure you want to delete "${fileName}"?`)) {
      return
    }

    setDeleting(fileName)
    setError(null)
    setSuccess(null)

    try {
      const response = await fetch('/api/rag', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ragId: RAG_ID,
          documentNames: [`storage/${fileName}`], // Add storage prefix as per API format
        }),
      })

      const data = await response.json()

      if (data.success) {
        setSuccess(`Successfully deleted ${fileName}`)
        loadDocuments() // Reload documents
        setTimeout(() => setSuccess(null), 5000)
      } else {
        setError(data.error || 'Failed to delete document')
      }
    } catch (err) {
      console.error('Failed to delete document:', err)
      setError('Network error while deleting document')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-4 transition-colors"
          >
            <FiArrowLeft />
            <span>Back to Search</span>
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Knowledge Base</h1>
              <p className="text-slate-400">
                Upload and manage your documents for AI-powered search
              </p>
            </div>
            <button
              onClick={loadDocuments}
              disabled={loading}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white disabled:opacity-50"
              title="Refresh documents"
            >
              <FiRefreshCw className={`text-xl ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-800 rounded-lg">
            <div className="text-red-400">{error}</div>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-900/20 border border-green-800 rounded-lg">
            <div className="text-green-400">{success}</div>
          </div>
        )}

        {/* Upload Zone */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Upload Documents</h2>
          <UploadZone onUpload={handleUpload} uploading={uploading} />
        </div>

        {/* Documents Grid */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Your Documents</h2>
          {loading ? (
            <div className="space-y-4">
              <div className="h-32 bg-slate-800 rounded-lg animate-pulse"></div>
              <div className="h-32 bg-slate-800 rounded-lg animate-pulse"></div>
              <div className="h-32 bg-slate-800 rounded-lg animate-pulse"></div>
            </div>
          ) : (
            <DocumentGrid
              documents={documents}
              onDelete={handleDelete}
              deleting={deleting}
            />
          )}
        </div>
      </div>
    </div>
  )
}
