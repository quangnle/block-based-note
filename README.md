# Block-Based Notes

A modern, block-based note-taking application built with React, TypeScript, and Tailwind CSS.

## Features

### Core Features
- **Block-based editing**: Create and edit different types of content blocks
- **Rich text formatting**: Bold, italic, underline with keyboard shortcuts (Ctrl+B, Ctrl+I, Ctrl+U)
- **Multiple block types**: Headers, normal text, math equations, images, and code blocks
- **Slash commands**: Type `/` to quickly change block types
- **Inline math rendering**: Support for LaTeX math expressions
- **Code highlighting**: Syntax highlighting for code blocks with language selection
- **Image support**: Upload and resize images
- **Export functionality**: Export to Markdown with or without embedded images

### Drag and Drop Functionality
- **Visual drag handles**: Hover over blocks to see the drag handle (⋮⋮ icon)
- **Smooth animations**: Blocks rotate slightly when being dragged
- **Drop zones**: Visual feedback shows where blocks can be dropped
- **Intuitive reordering**: Drag blocks to reorder them in the document
- **Keyboard friendly**: All existing keyboard shortcuts still work

### Block Types
- **Headers** (H1, H2, H3): Different heading levels
- **Normal text**: Regular paragraph text with formatting
- **Math blocks**: LaTeX math equations with live preview
- **Images**: Upload and resize images
- **Code blocks**: Syntax-highlighted code with language selection

## Usage

### Creating and Editing Blocks
1. Click on any block to start editing
2. Use the slash menu (`/`) to change block types
3. Use keyboard shortcuts for text formatting
4. Press Enter to create new blocks

### Drag and Drop
1. Hover over any block to see the drag handle (⋮⋮ icon)
2. Click and drag the handle to move the block
3. Drop the block in the desired position
4. Visual feedback shows valid drop zones

### Keyboard Shortcuts
- `Ctrl+B`: Bold text
- `Ctrl+I`: Italic text  
- `Ctrl+U`: Underline text
- `Enter`: Create new block
- `Shift+Enter`: New line within block
- `Arrow keys`: Navigate between blocks

### Export Options
- **Export Markdown**: Basic markdown export
- **Export with Images**: Includes embedded images in a ZIP file

## Development

### Setup
```bash
npm install
npm run dev
```

### Technologies Used
- React 18 with TypeScript
- Tailwind CSS for styling
- KaTeX for math rendering
- Prism.js for code highlighting
- Lucide React for icons

## Project Structure

```
src/
├── components/          # React components
│   ├── BlockComponent.tsx    # Individual block rendering
│   ├── BlockEditor.tsx       # Main editor component
│   ├── SlashMenu.tsx         # Block type selection menu
│   ├── DropZone.tsx          # Drag and drop zones
│   └── ...                   # Other components
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
└── constants/          # Application constants
``` 