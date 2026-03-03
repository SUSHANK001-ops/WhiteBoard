"use client"
import React, { useRef, useState, useEffect, useCallback } from 'react'
import DrawTools, { DrawingTool } from './DrawTools'

interface MousePosition {
  x: number
  y: number
}

interface DrawingState {
  isDrawing: boolean
  startPos: MousePosition | null
  currentPath: MousePosition[]
}

const Canvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [mousePos, setMousePos] = useState<MousePosition>({ x: 0, y: 0 })
  const [isMouseOnCanvas, setIsMouseOnCanvas] = useState(false)
  const [drawingState, setDrawingState] = useState<DrawingState>({
    isDrawing: false,
    startPos: null,
    currentPath: []
  })
  
  const [currentTool, setCurrentTool] = useState<DrawingTool>({
    type: 'pen',
    color: '#000000',
    size: 5,
    opacity: 1
  })
  
  const [history, setHistory] = useState<ImageData[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)

  // Save current canvas state to history
  const saveToHistory = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(imageData)
    
    // Limit history size to prevent memory issues
    if (newHistory.length > 50) {
      newHistory.shift()
    } else {
      setHistoryIndex(prev => prev + 1)
    }
    
    setHistory(newHistory)
  }, [history, historyIndex])

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set initial canvas background
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    
    // Save initial state
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    setHistory([imageData])
    setHistoryIndex(0)
  }, [])

  const getMousePosition = (e: MouseEvent): MousePosition => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }

    const rect = canvas.getBoundingClientRect()
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    }
  }

  const drawLine = (ctx: CanvasRenderingContext2D, from: MousePosition, to: MousePosition) => {
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(to.x, to.y)
    ctx.stroke()
  }

  const drawRectangle = (ctx: CanvasRenderingContext2D, start: MousePosition, end: MousePosition) => {
    const width = end.x - start.x
    const height = end.y - start.y
    ctx.beginPath()
    ctx.rect(start.x, start.y, width, height)
    ctx.stroke()
  }

  const drawCircle = (ctx: CanvasRenderingContext2D, start: MousePosition, end: MousePosition) => {
    const radius = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2))
    ctx.beginPath()
    ctx.arc(start.x, start.y, radius, 0, 2 * Math.PI)
    ctx.stroke()
  }

  const drawArrow = (ctx: CanvasRenderingContext2D, start: MousePosition, end: MousePosition) => {
    const headLength = Math.max(10, currentTool.size)
    const angle = Math.atan2(end.y - start.y, end.x - start.x)

    // Draw line
    ctx.beginPath()
    ctx.moveTo(start.x, start.y)
    ctx.lineTo(end.x, end.y)
    ctx.stroke()

    // Draw arrowhead
    ctx.beginPath()
    ctx.moveTo(end.x, end.y)
    ctx.lineTo(
      end.x - headLength * Math.cos(angle - Math.PI / 6),
      end.y - headLength * Math.sin(angle - Math.PI / 6)
    )
    ctx.moveTo(end.x, end.y)
    ctx.lineTo(
      end.x - headLength * Math.cos(angle + Math.PI / 6),
      end.y - headLength * Math.sin(angle + Math.PI / 6)
    )
    ctx.stroke()
  }

  const setupDrawingContext = (ctx: CanvasRenderingContext2D) => {
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = currentTool.size
    ctx.globalAlpha = currentTool.opacity
    
    if (currentTool.type === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out'
    } else {
      ctx.globalCompositeOperation = 'source-over'
      ctx.strokeStyle = currentTool.color
    }
  }

  // Mouse event handlers
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const handleMouseMove = (e: MouseEvent) => {
      const pos = getMousePosition(e)
      setMousePos(pos)

      if (!drawingState.isDrawing) return

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      setupDrawingContext(ctx)

      if (currentTool.type === 'pen' || currentTool.type === 'eraser') {
        // Free drawing
        if (drawingState.currentPath.length > 0) {
          const lastPos = drawingState.currentPath[drawingState.currentPath.length - 1]
          drawLine(ctx, lastPos, pos)
        }
        setDrawingState(prev => ({
          ...prev,
          currentPath: [...prev.currentPath, pos]
        }))
      } else if (drawingState.startPos) {
        // Shape drawing - clear and redraw
        const imageData = history[historyIndex]
        if (imageData) {
          ctx.putImageData(imageData, 0, 0)
        }
        
        setupDrawingContext(ctx)
        
        switch (currentTool.type) {
          case 'line':
            drawLine(ctx, drawingState.startPos, pos)
            break
          case 'rectangle':
            drawRectangle(ctx, drawingState.startPos, pos)
            break
          case 'circle':
            drawCircle(ctx, drawingState.startPos, pos)
            break
          case 'arrow':
            drawArrow(ctx, drawingState.startPos, pos)
            break
        }
      }
    }

    const handleMouseDown = (e: MouseEvent) => {
      const pos = getMousePosition(e)
      
      // Save current state before starting to draw
      saveToHistory()
      
      setDrawingState({
        isDrawing: true,
        startPos: pos,
        currentPath: [pos]
      })

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      setupDrawingContext(ctx)

      if (currentTool.type === 'pen' || currentTool.type === 'eraser') {
        ctx.beginPath()
        ctx.moveTo(pos.x, pos.y)
      }
    }

    const handleMouseUp = () => {
      setDrawingState({
        isDrawing: false,
        startPos: null,
        currentPath: []
      })
    }

    const handleMouseEnter = () => {
      setIsMouseOnCanvas(true)
    }

    const handleMouseLeave = () => {
      setIsMouseOnCanvas(false)
      // Stop drawing when mouse leaves canvas
      setDrawingState({
        isDrawing: false,
        startPos: null,
        currentPath: []
      })
    }

    canvas.addEventListener('mousemove', handleMouseMove)
    canvas.addEventListener('mousedown', handleMouseDown)
    canvas.addEventListener('mouseup', handleMouseUp)
    canvas.addEventListener('mouseenter', handleMouseEnter)
    canvas.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove)
      canvas.removeEventListener('mousedown', handleMouseDown)
      canvas.removeEventListener('mouseup', handleMouseUp)
      canvas.removeEventListener('mouseenter', handleMouseEnter)
      canvas.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [drawingState, currentTool, history, historyIndex, saveToHistory])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'z':
            e.preventDefault()
            if (e.shiftKey) {
              handleRedo()
            } else {
              handleUndo()
            }
            break
          case 'y':
            e.preventDefault()
            handleRedo()
            break
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Tool change handler
  const handleToolChange = (newTool: Partial<DrawingTool>) => {
    setCurrentTool(prev => ({ ...prev, ...newTool }))
  }

  // Undo functionality
  const handleUndo = () => {
    if (historyIndex > 0) {
      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (!canvas || !ctx) return

      const prevImageData = history[historyIndex - 1]
      if (prevImageData) {
        ctx.putImageData(prevImageData, 0, 0)
        setHistoryIndex(prev => prev - 1)
      }
    }
  }

  // Redo functionality
  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (!canvas || !ctx) return

      const nextImageData = history[historyIndex + 1]
      if (nextImageData) {
        ctx.putImageData(nextImageData, 0, 0)
        setHistoryIndex(prev => prev + 1)
      }
    }
  }

  // Clear canvas
  const handleClearCanvas = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    saveToHistory()
  }
  return (
    <div className="flex gap-4 p-4 min-h-screen bg-gray-100">
      {/* Drawing Tools Panel */}
      <div className="flex-shrink-0 w-64">
        <DrawTools
          currentTool={currentTool}
          onToolChange={handleToolChange}
          onClearCanvas={handleClearCanvas}
          onUndo={handleUndo}
          onRedo={handleRedo}
        />
      </div>

      {/* Canvas Area */}
      <div className="flex-1 flex flex-col items-center gap-4">
        <div className="text-sm text-gray-600 bg-white px-3 py-1 rounded-full shadow-sm">
          Mouse Position: {isMouseOnCanvas ? `X: ${mousePos.x.toFixed(0)}, Y: ${mousePos.y.toFixed(0)}` : 'Not on canvas'}
        </div>
        
        <div className="bg-white rounded-lg shadow-lg p-4">
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            className="border border-gray-300 cursor-crosshair bg-white rounded-md"
            style={{ 
              maxWidth: '100%', 
              height: 'auto',
              cursor: currentTool.type === 'eraser' ? 'crosshair' : 
                     currentTool.type === 'pen' ? 'crosshair' : 
                     'crosshair'
            }}
          />
        </div>

        {/* Status Bar */}
        <div className="bg-white px-4 py-2 rounded-full shadow-sm text-sm text-gray-600">
          Tool: <span className="font-medium">{currentTool.type}</span> | 
          Size: <span className="font-medium">{currentTool.size}px</span> | 
          Color: <span 
            className="inline-block w-4 h-4 rounded-full border border-gray-300 align-middle ml-1"
            style={{ backgroundColor: currentTool.color }}
          ></span>
        </div>
      </div>
    </div>
  )
}

export default Canvas