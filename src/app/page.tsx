'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export default function Home() {
  const [gameState, setGameState] = useState<'welcome' | 'playing' | 'revealed'>('welcome')
  const [scratchProgress, setScratchProgress] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isScratching, setIsScratching] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)

  // Initialize canvas
  useEffect(() => {
    if (gameState === 'playing' && canvasRef.current) {
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      if (ctx) {
        // Create scratch card surface
        ctx.fillStyle = '#c0c0c0'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        
        // Add texture pattern
        ctx.fillStyle = '#a0a0a0'
        for (let i = 0; i < canvas.width; i += 20) {
          for (let j = 0; j < canvas.height; j += 20) {
            if ((i + j) % 40 === 0) {
              ctx.fillRect(i, j, 10, 10)
            }
          }
        }
        
        // Add "SCRATCH HERE" text
        ctx.fillStyle = '#666'
        ctx.font = 'bold 24px Arial'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('SCRATCH HERE', canvas.width / 2, canvas.height / 2)
      }
    }
  }, [gameState])

  const startGame = () => {
    setGameState('playing')
    setScratchProgress(0)
    setShowConfetti(false)
  }

  const handleScratchStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (gameState !== 'playing') return
    setIsScratching(true)
    scratch(e)
  }

  const handleScratchMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isScratching || gameState !== 'playing') return
    scratch(e)
  }

  const handleScratchEnd = () => {
    setIsScratching(false)
  }

  const scratch = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    let clientX, clientY

    if ('touches' in e) {
      clientX = e.touches[0].clientX
      clientY = e.touches[0].clientY
    } else {
      clientX = e.clientX
      clientY = e.clientY
    }

    const x = clientX - rect.left
    const y = clientY - rect.top

    // Create scratch effect
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(x, y, 25, 0, Math.PI * 2)
    ctx.fill()

    // Calculate progress
    calculateProgress()
  }

  const calculateProgress = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const pixels = imageData.data
    let transparentPixels = 0

    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] < 128) {
        transparentPixels++
      }
    }

    const progress = (transparentPixels / (pixels.length / 4)) * 100
    setScratchProgress(progress)

    // Auto reveal at 65%
    if (progress > 65 && gameState === 'playing') {
      revealAll()
    }
  }

  const revealAll = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear entire canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    setGameState('revealed')
    setShowConfetti(true)
    
    // Hide confetti after 5 seconds
    setTimeout(() => setShowConfetti(false), 5000)
  }

  const resetGame = () => {
    setGameState('welcome')
    setScratchProgress(0)
    setShowConfetti(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Floating decorative elements */}
      <div className="absolute top-10 left-10 text-4xl animate-bounce">🎈</div>
      <div className="absolute top-20 right-20 text-3xl animate-bounce" style={{animationDelay: '0.5s'}}>🌸</div>
      <div className="absolute bottom-20 left-20 text-3xl animate-bounce" style={{animationDelay: '1s'}}>🌺</div>
      <div className="absolute bottom-10 right-10 text-4xl animate-bounce" style={{animationDelay: '1.5s'}}>🎀</div>

      {/* Confetti effect */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                backgroundColor: `hsl(${Math.random() * 360}, 70%, 60%)`,
                animationDelay: `${Math.random() * 2}s`,
              }}
            />
          ))}
        </div>
      )}

      <Card className="w-full max-w-md p-8 bg-white/90 backdrop-blur-sm shadow-2xl border-4 border-pink-200">
        {gameState === 'welcome' && (
          <div className="text-center space-y-6">
            <div className="text-6xl mb-4">👶</div>
            <h1 className="text-3xl font-bold text-pink-600 mb-2">
              Baby Reveal Surprise!
            </h1>
            <p className="text-gray-600 mb-6">
              Get ready to discover the precious name we've chosen for our baby girl!
            </p>
            <Button 
              onClick={startGame}
              className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-bold py-3 px-6 md:py-4 md:px-8 text-base md:text-lg rounded-full shadow-lg transform hover:scale-105 transition-all duration-200 w-full max-w-xs mx-auto"
            >
              🎮 Scratch to Reveal the Surprise!
            </Button>
            <div className="flex justify-center space-x-4 mt-6">
              <span className="text-2xl">🌟</span>
              <span className="text-2xl">💕</span>
              <span className="text-2xl">🌟</span>
            </div>
          </div>
        )}

        {gameState === 'playing' && (
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold text-purple-600 mb-4">
              Scratch the Card to Reveal!
            </h2>
            <div className="text-sm text-gray-500 mb-2">
              Progress: {Math.round(scratchProgress)}%
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <div 
                className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${scratchProgress}%` }}
              />
            </div>
            
            <div 
              ref={containerRef}
              className="relative mx-auto border-4 border-pink-300 rounded-lg overflow-hidden shadow-lg"
              style={{ width: '300px', height: '200px' }}
            >
              {/* Hidden message underneath */}
              <div className="absolute inset-0 bg-gradient-to-br from-pink-200 to-purple-200 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-2">✨</div>
                  <div className="text-2xl font-bold text-pink-600">
                    It's Baby XARA! ✨
                  </div>
                  <div className="text-lg text-purple-600 mt-1">
                    Welcome to the World! 🌍
                  </div>
                </div>
              </div>
              
              {/* Scratch card canvas */}
              <canvas
                ref={canvasRef}
                width={300}
                height={200}
                className="absolute inset-0 cursor-pointer touch-none"
                onMouseDown={handleScratchStart}
                onMouseMove={handleScratchMove}
                onMouseUp={handleScratchEnd}
                onMouseLeave={handleScratchEnd}
                onTouchStart={handleScratchStart}
                onTouchMove={handleScratchMove}
                onTouchEnd={handleScratchEnd}
              />
            </div>
            
            <p className="text-sm text-gray-500 mt-4">
              Use your mouse or finger to scratch the silver area!
            </p>
          </div>
        )}

        {gameState === 'revealed' && (
          <div className="text-center space-y-6">
            <div className="text-6xl mb-4 animate-bounce">🎉</div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-4">
              Welcome Baby XARA! 🎉
            </h2>
            <p className="text-lg text-gray-600 mb-6">
              Our precious baby girl has been revealed! 
              We're so excited to welcome XARA to our family! 💕
            </p>
            
            <div className="bg-gradient-to-r from-pink-100 to-purple-100 p-6 rounded-lg mb-6">
              <div className="text-6xl mb-4">👶🏻</div>
              <div className="text-2xl font-bold text-pink-600 mb-2">
                Baby XARA
              </div>
              <div className="text-gray-600">
                So much love awaits you! 🌟
              </div>
            </div>
            
            <Button 
              onClick={resetGame}
              className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-bold py-3 px-6 rounded-full shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              🔄 Play Again
            </Button>
            
            <div className="flex justify-center space-x-4 mt-4">
              <span className="text-2xl animate-pulse">💖</span>
              <span className="text-2xl animate-pulse" style={{animationDelay: '0.5s'}}>🌸</span>
              <span className="text-2xl animate-pulse" style={{animationDelay: '1s'}}>💖</span>
            </div>
          </div>
        )}
      </Card>

      <style jsx global>{`
        @keyframes confetti {
          0% {
            transform: translateY(-100vh) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
        
        .animate-confetti {
          animation: confetti 3s linear infinite;
        }
      `}</style>
    </div>
  )
}