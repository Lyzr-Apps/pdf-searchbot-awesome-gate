'use client'

import { useState, useEffect, useRef } from 'react'
import Sidebar, { ChatHistory } from '@/components/sidebar/Sidebar'
import ChatMessage, { ChatMessage as ChatMessageType } from '@/components/chat/ChatMessage'
import SearchInput from '@/components/chat/SearchInput'
import { callAIAgent } from '@/lib/aiAgent'
import { FiSearch, FiLoader } from 'react-icons/fi'

const AGENT_ID = '697b75c7c03792e039e5db11'
const STORAGE_KEY = 'knowledge_search_history'

export default function HomePage() {
  const [messages, setMessages] = useState<ChatMessageType[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [chatHistory, setChatHistory] = useState<ChatHistory[]>([])
  const [currentChatId, setCurrentChatId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Load chat history from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setChatHistory(parsed)
      } catch (e) {
        console.error('Failed to parse chat history:', e)
      }
    }
  }, [])

  // Save chat history to localStorage
  useEffect(() => {
    if (chatHistory.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(chatHistory))
    }
  }, [chatHistory])

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSearch = async (query: string) => {
    setError(null)
    const userMessage: ChatMessageType = {
      id: Date.now().toString(),
      role: 'user',
      content: query,
      timestamp: Date.now(),
    }

    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)

    try {
      const response = await callAIAgent(query, AGENT_ID)

      if (response.success) {
        // Extract text from response - handle plain text responses
        let responseText = ''

        if (response.raw_response && typeof response.raw_response === 'string') {
          responseText = response.raw_response
        } else if (response.response?.message) {
          responseText = response.response.message
        } else if (response.response?.result) {
          if (typeof response.response.result === 'string') {
            responseText = response.response.result
          } else if (response.response.result.text) {
            responseText = response.response.result.text
          } else if (response.response.result.answer) {
            responseText = response.response.result.answer
          }
        }

        if (!responseText) {
          responseText = 'I received your question but could not generate a response. Please try again.'
        }

        const assistantMessage: ChatMessageType = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: responseText,
          timestamp: Date.now(),
        }

        setMessages(prev => [...prev, assistantMessage])

        // Update chat history
        if (!currentChatId) {
          const newChatId = Date.now().toString()
          const newChat: ChatHistory = {
            id: newChatId,
            title: query.slice(0, 50) + (query.length > 50 ? '...' : ''),
            timestamp: Date.now(),
            preview: responseText.slice(0, 100) + (responseText.length > 100 ? '...' : ''),
          }
          setCurrentChatId(newChatId)
          setChatHistory(prev => [newChat, ...prev].slice(0, 20)) // Keep last 20 chats
        } else {
          // Update existing chat
          setChatHistory(prev =>
            prev.map(chat =>
              chat.id === currentChatId
                ? { ...chat, timestamp: Date.now(), preview: responseText.slice(0, 100) }
                : chat
            )
          )
        }
      } else {
        setError(response.error || 'Failed to get response from the assistant')
        const errorMessage: ChatMessageType = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: 'Sorry, I encountered an error processing your request. Please try again.',
          timestamp: Date.now(),
        }
        setMessages(prev => [...prev, errorMessage])
      }
    } catch (err) {
      console.error('Search error:', err)
      setError('Network error occurred')
      const errorMessage: ChatMessageType = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, a network error occurred. Please check your connection and try again.',
        timestamp: Date.now(),
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleNewSearch = () => {
    setMessages([])
    setCurrentChatId(null)
    setError(null)
  }

  const handleSelectChat = (chatId: string) => {
    // In a real app, you'd load the chat messages from storage
    // For now, just set the current chat ID
    setCurrentChatId(chatId)
    setMessages([])
    setError(null)
  }

  return (
    <div className="flex h-screen bg-slate-950">
      <Sidebar
        onNewSearch={handleNewSearch}
        chatHistory={chatHistory}
        currentChatId={currentChatId}
        onSelectChat={handleSelectChat}
      />

      <div className="flex-1 flex flex-col">
        {/* Main Chat Area */}
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center px-4">
                <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-6">
                  <FiSearch className="text-blue-400 text-4xl" />
                </div>
                <h1 className="text-3xl font-bold text-white mb-3">
                  Knowledge Search Assistant
                </h1>
                <p className="text-slate-400 text-lg mb-6 max-w-md mx-auto">
                  Ask questions about your uploaded documents and get instant answers
                </p>
                <div className="space-y-2 text-sm text-slate-500">
                  <p>Upload documents in the Knowledge Base to get started</p>
                  <p>Ask natural language questions about your content</p>
                  <p>Get answers with source citations</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto w-full">
              {messages.map(message => (
                <ChatMessage key={message.id} message={message} />
              ))}

              {isLoading && (
                <div className="flex gap-4 p-6 bg-slate-800/50">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                    <FiLoader className="text-blue-400 animate-spin" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-slate-400 mb-2">
                      Knowledge Assistant
                    </div>
                    <div className="space-y-2">
                      <div className="h-4 bg-slate-700 rounded w-3/4 animate-pulse"></div>
                      <div className="h-4 bg-slate-700 rounded w-1/2 animate-pulse"></div>
                    </div>
                    <div className="text-sm text-slate-500 mt-3">
                      Searching your knowledge base...
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="p-4 mx-6 mb-4 bg-red-900/20 border border-red-800 rounded-lg">
                  <div className="text-red-400 text-sm">{error}</div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Search Input */}
        <SearchInput onSearch={handleSearch} disabled={isLoading} />
      </div>
    </div>
  )
}
