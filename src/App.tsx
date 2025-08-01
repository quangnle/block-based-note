import React, { useState } from 'react'
import BlockEditor from './components/BlockEditor'
import Demo from './components/Demo'

function App() {
  const [showDemo, setShowDemo] = useState(true)

  const handleStartEditor = () => {
    setShowDemo(false)
    // Focus vào block đầu tiên sau khi chuyển sang editor
    setTimeout(() => {
      const firstBlock = document.querySelector('.block-content') as HTMLElement
      if (firstBlock) {
        firstBlock.focus()
      }
    }, 100)
  }

  return (
    <div className="block-editor">
      {showDemo ? (
        <div>
          <Demo />
          <div className="text-center mb-8">
            <button
              onClick={handleStartEditor}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Bắt đầu sử dụng Editor
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div className="text-center mb-8">
            <button
              onClick={() => setShowDemo(true)}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              ← Quay lại Demo
            </button>
          </div>
          <BlockEditor />
        </div>
      )}
    </div>
  )
}

export default App 