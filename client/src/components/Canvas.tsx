"use client"
import React, { useRef, useState, useEffect } from 'react'

interface MousePosition {
  x: number
  y: number
}

const Canvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [mousePos, setMousePos] = useState<MousePosition>({ x: 0, y: 0 })
  const [isMouseOnCanvas, setIsMouseOnCanvas] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      setMousePos({ x, y })
    }

    const handleMouseEnter = () => {
      setIsMouseOnCanvas(true)
    }

    const handleMouseLeave = () => {
      setIsMouseOnCanvas(false)
    }

    canvas.addEventListener('mousemove', handleMouseMove)
    canvas.addEventListener('mouseenter', handleMouseEnter)
    canvas.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove)
      canvas.removeEventListener('mouseenter', handleMouseEnter)
      canvas.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [])

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <div className="text-sm text-gray-600">
        Mouse Position: {isMouseOnCanvas ? `X: ${mousePos.x.toFixed(0)}, Y: ${mousePos.y.toFixed(0)}` : 'Not on canvas'}
      </div>
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className="border border-gray-300 cursor-crosshair bg-white"
        style={{ maxWidth: '100%', height: 'auto' }}
      />
    </div>
  )
}

export default Canvas