import React from 'react'

const Demo: React.FC = () => {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-center">
        Block Based Notes Editor - Demo
      </h1>
      
      <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Hướng dẫn sử dụng:</h2>
        
        <div className="space-y-4">
          <div>
            <h3 className="font-medium text-blue-600">⌨️ Keyboard Shortcuts:</h3>
            <ul className="list-disc list-inside ml-4 space-y-1 text-sm">
              <li><code>/</code> - Mở menu chọn loại block</li>
              <li><code>Enter</code> - Tạo block mới</li>
              <li><code>Shift + Enter</code> - Xuống dòng trong block hiện tại</li>
              <li><code>Arrow keys</code> - Di chuyển trong slash menu</li>
              <li><code>Tab/Enter</code> - Chọn item trong slash menu</li>
              <li><code>Escape</code> - Đóng menu/modal</li>
              <li><code>Ctrl+B</code> - Bold text (khi đã chọn)</li>
              <li><code>Ctrl+I</code> - Italic text (khi đã chọn)</li>
              <li><code>Ctrl+U</code> - Underline text (khi đã chọn)</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-medium text-green-600">📝 Block Types:</h3>
            <ul className="list-disc list-inside ml-4 space-y-1 text-sm">
              <li><strong>Header 1, 2, 3</strong> - Tiêu đề với font size khác nhau</li>
              <li><strong>Normal text</strong> - Văn bản thường với hỗ trợ list layout</li>
              <li><strong>Math equation</strong> - Công thức toán học với LaTeX</li>
              <li><strong>Image</strong> - Upload từ file, URL hoặc paste từ clipboard</li>
              <li><strong>Code block</strong> - Code với syntax highlighting cho JavaScript, C#, Python, và nhiều ngôn ngữ khác</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-medium text-orange-600">🎨 Text Formatting:</h3>
            <ul className="list-disc list-inside ml-4 space-y-1 text-sm">
              <li><strong>Bold</strong> - Làm đậm văn bản đã chọn</li>
              <li><strong>Italic</strong> - Làm nghiêng văn bản đã chọn</li>
              <li><strong>Underline</strong> - Gạch chân văn bản đã chọn</li>
              <li><strong>Toolbar</strong> - Xuất hiện khi chọn văn bản</li>
              <li><strong>Keyboard shortcuts</strong> - Ctrl+B, Ctrl+I, Ctrl+U</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-medium text-purple-600">🖱️ Mouse Interactions:</h3>
            <ul className="list-disc list-inside ml-4 space-y-1 text-sm">
              <li><strong>Hover</strong> - Hiện nút xóa block</li>
              <li><strong>Click</strong> - Focus vào block</li>
              <li><strong>Select text</strong> - Hiện toolbar định dạng văn bản</li>
              <li><strong>Drag & drop</strong> - Sắp xếp lại block (coming soon)</li>
            </ul>
          </div>
        </div>
      </div>
      
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h3 className="font-medium text-yellow-800 mb-2">💡 Tips:</h3>
        <ul className="list-disc list-inside space-y-1 text-sm text-yellow-700">
          <li>Bắt đầu typing và bấm <code>/</code> để thấy menu</li>
          <li>Thử chọn "Math equation" để test modal nhập công thức</li>
          <li>Thử chọn "Image" để test upload hình ảnh</li>
          <li>Hover vào block để thấy nút xóa</li>
          <li>Trong normal text, bạn có thể viết <code>$x^2 + y^2 = r^2$</code> cho inline math</li>
          <li>Chọn văn bản để thấy toolbar định dạng xuất hiện</li>
          <li>Thử Ctrl+B, Ctrl+I, Ctrl+U để định dạng văn bản nhanh</li>
        </ul>
      </div>
    </div>
  )
}

export default Demo 