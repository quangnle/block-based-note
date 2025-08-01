import React, { useState, useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'

interface Language {
  value: string
  label: string
  icon?: string
}

interface LanguageSelectorProps {
  currentLanguage: string
  onLanguageChange: (language: string) => void
  isOpen: boolean
  onToggle: () => void
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  currentLanguage,
  onLanguageChange,
  isOpen,
  onToggle
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null)

  const languages: Language[] = [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'typescript', label: 'TypeScript' },
    { value: 'jsx', label: 'JSX' },
    { value: 'tsx', label: 'TSX' },
    { value: 'csharp', label: 'C#' },
    { value: 'python', label: 'Python' },
    { value: 'java', label: 'Java' },
    { value: 'cpp', label: 'C++' },
    { value: 'c', label: 'C' },
    { value: 'css', label: 'CSS' },
    { value: 'markup', label: 'HTML' },
    { value: 'json', label: 'JSON' },
    { value: 'markdown', label: 'Markdown' },
    { value: 'sql', label: 'SQL' },
    { value: 'bash', label: 'Bash' },
    { value: 'yaml', label: 'YAML' },

  ]

  const getCurrentLanguageLabel = (): string => {
    const lang = languages.find(l => l.value === currentLanguage)
    return lang ? lang.label : currentLanguage
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onToggle()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onToggle])

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={onToggle}
        className="flex items-center space-x-1 px-2 py-1 text-xs text-gray-400 hover:text-gray-200 transition-colors rounded"
      >
        <span>{getCurrentLanguageLabel()}</span>
        <ChevronDown size={12} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-gray-700 border border-gray-600 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
          {languages.map((language) => (
            <button
              key={language.value}
              onClick={() => {
                onLanguageChange(language.value)
                onToggle()
              }}
              className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-600 transition-colors ${
                currentLanguage === language.value ? 'bg-gray-600 text-white' : 'text-gray-200'
              }`}
            >
              {language.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default LanguageSelector 