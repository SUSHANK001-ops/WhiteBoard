"use client"
import React from 'react'

export interface DrawingTool {
  type: 'pen' | 'eraser' | 'line' | 'rectangle' | 'circle' | 'arrow'
  color: string
  size: number
  opacity: number
}

interface DrawToolsProps {
  currentTool: DrawingTool
  onToolChange: (tool: Partial<DrawingTool>) => void
  onClearCanvas: () => void
  onUndo: () => void
  onRedo: () => void
}

const DrawTools: React.FC<DrawToolsProps> = ({
  currentTool,
  onToolChange,
  onClearCanvas,
  onUndo,
  onRedo
}) => {
  const colors = [
    '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00',
    '#FF00FF', '#00FFFF', '#FFA500', '#800080', '#FFC0CB'
  ]

  const tools = [
    { type: 'pen' as const, icon: '✏️', label: 'Pen' },
    { type: 'eraser' as const, icon: '🧹', label: 'Eraser' },
    { type: 'line' as const, icon: '📏', label: 'Line' },
    { type: 'rectangle' as const, icon: '⬜', label: 'Rectangle' },
    { type: 'circle' as const, icon: '⭕', label: 'Circle' },
    { type: 'arrow' as const, icon: '➡️', label: 'Arrow' }
  ]

  return (
    <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-lg">
      {/* Drawing Tools */}
      <div className="mb-4">
        <h3 className="text-sm font-semibold mb-2 text-gray-700">Tools</h3>
        <div className="flex flex-wrap gap-2">
          {tools.map(tool => (
            <button
              key={tool.type}
              onClick={() => onToolChange({ type: tool.type })}
              className={`
                flex flex-col items-center p-2 rounded-lg border-2 transition-all
                ${currentTool.type === tool.type 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }
              `}
              title={tool.label}
            >
              <span className="text-lg">{tool.icon}</span>
              <span className="text-xs mt-1">{tool.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Color Palette */}
      <div className="mb-4">
        <h3 className="text-sm font-semibold mb-2 text-gray-700">Colors</h3>
        <div className="flex flex-wrap gap-2">
          {colors.map(color => (
            <button
              key={color}
              onClick={() => onToolChange({ color })}
              className={`
                w-8 h-8 rounded-full border-2 transition-all
                ${currentTool.color === color 
                  ? 'border-gray-600 scale-110' 
                  : 'border-gray-300 hover:border-gray-500'
                }
              `}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
      </div>

      {/* Brush Size */}
      <div className="mb-4">
        <h3 className="text-sm font-semibold mb-2 text-gray-700">Brush Size</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">1</span>
          <input
            type="range"
            min="1"
            max="50"
            value={currentTool.size}
            onChange={(e) => onToolChange({ size: parseInt(e.target.value) })}
            className="flex-1 accent-blue-500"
          />
          <span className="text-xs text-gray-500">50</span>
        </div>
        <div className="text-center mt-1">
          <span className="text-xs text-gray-600">{currentTool.size}px</span>
        </div>
      </div>

      {/* Opacity */}
      <div className="mb-4">
        <h3 className="text-sm font-semibold mb-2 text-gray-700">Opacity</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">0%</span>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.1"
            value={currentTool.opacity}
            onChange={(e) => onToolChange({ opacity: parseFloat(e.target.value) })}
            className="flex-1 accent-blue-500"
          />
          <span className="text-xs text-gray-500">100%</span>
        </div>
        <div className="text-center mt-1">
          <span className="text-xs text-gray-600">{Math.round(currentTool.opacity * 100)}%</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2">
        <div className="flex gap-2">
          <button
            onClick={onUndo}
            className="flex-1 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-sm transition-colors"
            title="Undo (Ctrl+Z)"
          >
            ↶ Undo
          </button>
          <button
            onClick={onRedo}
            className="flex-1 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-sm transition-colors"
            title="Redo (Ctrl+Y)"
          >
            ↷ Redo
          </button>
        </div>
        <button
          onClick={onClearCanvas}
          className="w-full px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md text-sm transition-colors"
          title="Clear entire canvas"
        >
          🗑️ Clear Canvas
        </button>
      </div>

      {/* Tool Preview */}
      <div className="mt-4 p-3 bg-gray-50 rounded-md">
        <h4 className="text-xs font-semibold text-gray-600 mb-2">Preview</h4>
        <div className="flex items-center justify-center h-8">
          <div
            className="rounded-full border"
            style={{
              width: `${Math.min(currentTool.size, 20)}px`,
              height: `${Math.min(currentTool.size, 20)}px`,
              backgroundColor: currentTool.type === 'eraser' ? '#ffffff' : currentTool.color,
              opacity: currentTool.opacity,
              border: currentTool.type === 'eraser' ? '2px solid #ccc' : 'none'
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default DrawTools