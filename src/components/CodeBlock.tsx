import React, { useEffect, useRef } from 'react'
import Prism from 'prismjs'
import 'prismjs/themes/prism.css'

// Core dependencies first
import 'prismjs/components/prism-clike'
import 'prismjs/components/prism-markup'

// C family (clike -> c -> cpp)
import 'prismjs/components/prism-c'
import 'prismjs/components/prism-cpp'

// JavaScript family (markup -> javascript -> typescript -> jsx/tsx)
import 'prismjs/components/prism-javascript'
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-jsx'
import 'prismjs/components/prism-tsx'

// Other languages
import 'prismjs/components/prism-csharp'
import 'prismjs/components/prism-python'
import 'prismjs/components/prism-java'
import 'prismjs/components/prism-css'
import 'prismjs/components/prism-json'
import 'prismjs/components/prism-markdown'
import 'prismjs/components/prism-sql'
import 'prismjs/components/prism-bash'
import 'prismjs/components/prism-yaml'

import { CodeBlockMetadata } from '@/types'

interface CodeBlockProps {
  content: string
  language?: string
  fileName?: string
  isEditing?: boolean
  onEdit?: (content: string) => void
}

const CodeBlock: React.FC<CodeBlockProps> = ({
  content,
  language = 'javascript',
  fileName,
  isEditing = false,
  onEdit
}) => {
  const codeRef = useRef<HTMLElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!isEditing && codeRef.current) {
      Prism.highlightElement(codeRef.current)
    }
  }, [content, language, isEditing])

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (onEdit) {
      onEdit(e.target.value)
    }
  }

  const getLanguageDisplayName = (lang: string): string => {
    const languageMap: Record<string, string> = {
      'javascript': 'JavaScript',
      'typescript': 'TypeScript',
      'jsx': 'JSX',
      'tsx': 'TSX',
      'csharp': 'C#',
      'python': 'Python',
      'java': 'Java',
      'cpp': 'C++',
      'c': 'C',
      'css': 'CSS',
      'markup': 'HTML',
      'json': 'JSON',
      'markdown': 'Markdown',
      'sql': 'SQL',
      'bash': 'Bash',
             'yaml': 'YAML'
    }
    return languageMap[lang] || lang
  }

  if (isEditing) {
    return (
      <div className="code-block-editing">
        <div className="bg-gray-800 text-gray-200 p-4 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-400">
                {getLanguageDisplayName(language)}
              </span>
              {fileName && (
                <span className="text-xs text-gray-500">• {fileName}</span>
              )}
            </div>
          </div>
          <textarea
            ref={textareaRef}
            value={content}
            onChange={handleContentChange}
            className="w-full bg-transparent text-gray-100 font-mono text-sm resize-none border-none outline-none"
            style={{
              minHeight: '100px',
              lineHeight: '1.5',
              fontFamily: 'Consolas, Monaco, "Courier New", monospace'
            }}
            placeholder="Nhập code ở đây..."
          />
        </div>
      </div>
    )
  }

  return (
    <div className="code-block-view">
      <div className="bg-gray-800 text-gray-200 p-4 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-400">
              {getLanguageDisplayName(language)}
            </span>
            {fileName && (
              <span className="text-xs text-gray-500">• {fileName}</span>
            )}
          </div>
        </div>
        <pre className="m-0 overflow-x-auto">
          <code
            ref={codeRef}
            className={`language-${language}`}
            style={{
              fontFamily: 'Consolas, Monaco, "Courier New", monospace',
              fontSize: '14px',
              lineHeight: '1.5'
            }}
          >
            {content}
          </code>
        </pre>
      </div>
    </div>
  )
}

export default CodeBlock 