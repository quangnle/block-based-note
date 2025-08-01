import React from 'react'

const AdvancedFeatures: React.FC = () => {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-center">
        Tính năng Nâng cao
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Inline Math */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-blue-600">
            🧮 Inline Math
          </h2>
          <p className="text-gray-600 mb-4">
            Hỗ trợ công thức toán inline với syntax <code>$expression$</code>
          </p>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm font-mono">
              Ví dụ: <code>$x^2 + y^2 = r^2$</code>
            </p>
            <p className="text-sm font-mono">
              Ví dụ: <code>{'$\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}$'}</code>
            </p>
          </div>
        </div>

        {/* Image Handling */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-green-600">
            🖼️ Image Handling
          </h2>
          <ul className="space-y-2 text-sm">
            <li>• Drag & drop files</li>
            <li>• Paste từ clipboard (Ctrl+V)</li>
            <li>• Upload từ URL</li>
            <li>• Preview trước khi insert</li>
          </ul>
        </div>

        {/* Keyboard Navigation */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-purple-600">
            ⌨️ Keyboard Navigation
          </h2>
          <ul className="space-y-2 text-sm">
            <li>• Arrow keys trong slash menu</li>
            <li>• Tab/Enter để chọn</li>
            <li>• Escape để đóng</li>
            <li>• Enter để tạo block mới</li>
            <li>• Shift+Enter để xuống dòng</li>
          </ul>
        </div>

        {/* Accessibility */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-orange-600">
            ♿ Accessibility
          </h2>
          <ul className="space-y-2 text-sm">
            <li>• Screen reader support</li>
            <li>• Keyboard navigation đầy đủ</li>
            <li>• Focus management</li>
            <li>• ARIA labels</li>
          </ul>
        </div>
      </div>

      <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 text-yellow-800">
          🚀 Performance Optimizations
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <h3 className="font-medium mb-2">React Optimizations</h3>
            <ul className="text-sm space-y-1">
              <li>• React.memo cho components</li>
              <li>• useCallback cho event handlers</li>
              <li>• Debounced updates</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">Memory Management</h3>
            <ul className="text-sm space-y-1">
              <li>• Cleanup event listeners</li>
              <li>• Proper component unmounting</li>
              <li>• Image URL object cleanup</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">Lazy Loading</h3>
            <ul className="text-sm space-y-1">
              <li>• Lazy loading cho modals</li>
              <li>• Code splitting</li>
              <li>• Bundle optimization</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdvancedFeatures 