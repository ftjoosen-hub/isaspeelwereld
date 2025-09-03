'use client'

import { useState, useEffect } from 'react'
import { Screen } from '@/app/page'
import { useGame } from '@/contexts/GameContext'
import TTSButton from './TTSButton'

interface MathGameProps {
  world: string
  level: number
  onNavigate: (screen: Screen) => void
}

const GAME_TYPES = ['splitting', 'addition', 'subtraction', 'sequence', 'clock']

export default function MathGame({ world, level, onNavigate }: MathGameProps) {
  const [gameType, setGameType] = useState<string>('splitting')
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [score, setScore] = useState(0)
  const [gameComplete, setGameComplete] = useState(false)
  const [feedback, setFeedback] = useState<string>('')
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [draggedItem, setDraggedItem] = useState<string | null>(null)
  const [dropZones, setDropZones] = useState<{[key: string]: string[]}>({})
  const { updateProgress } = useGame()

  // Genereer vragen op basis van level en game type
  const generateQuestions = () => {
    const maxNumber = Math.min(10 + level * 2, 20) // Geleidelijk moeilijker
    
    switch (gameType) {
      case 'splitting':
        return generateSplittingQuestions(maxNumber)
      case 'addition':
        return generateAdditionQuestions(maxNumber)
      case 'subtraction':
        return generateSubtractionQuestions(maxNumber)
      case 'sequence':
        return generateSequenceQuestions(maxNumber)
      case 'clock':
        return generateClockQuestions()
      default:
        return []
    }
  }

  const generateSplittingQuestions = (maxNum: number) => {
    const questions = []
    for (let i = 0; i < 5; i++) {
      const total = Math.floor(Math.random() * (maxNum - 5)) + 5 // 5 tot maxNum
      const part1 = Math.floor(Math.random() * (total - 1)) + 1
      const part2 = total - part1
      
      questions.push({
        type: 'splitting',
        total: total,
        question: `Verdeel ${total} in twee delen`,
        correctParts: [part1, part2],
        visual: 'apples' // Voor visuele ondersteuning
      })
    }
    return questions
  }

  const generateAdditionQuestions = (maxNum: number) => {
    const questions = []
    for (let i = 0; i < 5; i++) {
      const a = Math.floor(Math.random() * (maxNum / 2)) + 1
      const b = Math.floor(Math.random() * (maxNum - a)) + 1
      const correct = a + b
      const wrongAnswers = [
        Math.max(0, correct - 1),
        correct + 1,
        Math.max(0, correct - 2)
      ].filter(ans => ans !== correct).slice(0, 2)
      
      const allOptions = [correct, ...wrongAnswers].sort(() => Math.random() - 0.5)
      const correctIndex = allOptions.indexOf(correct)
      
      questions.push({
        type: 'addition',
        question: `${a} + ${b} = ?`,
        a: a,
        b: b,
        options: allOptions,
        correct: correctIndex
      })
    }
    return questions
  }

  const generateSubtractionQuestions = (maxNum: number) => {
    const questions = []
    for (let i = 0; i < 5; i++) {
      const a = Math.floor(Math.random() * maxNum) + 5
      const b = Math.floor(Math.random() * a) + 1
      const correct = a - b
      const wrongAnswers = [
        Math.max(0, correct - 1),
        correct + 1,
        Math.max(0, correct + 2)
      ].filter(ans => ans !== correct).slice(0, 2)
      
      const allOptions = [correct, ...wrongAnswers].sort(() => Math.random() - 0.5)
      const correctIndex = allOptions.indexOf(correct)
      
      questions.push({
        type: 'subtraction',
        question: `${a} - ${b} = ?`,
        a: a,
        b: b,
        options: allOptions,
        correct: correctIndex
      })
    }
    return questions
  }

  const generateSequenceQuestions = (maxNum: number) => {
    const questions = []
    for (let i = 0; i < 3; i++) {
      const start = Math.floor(Math.random() * (maxNum - 5)) + 1
      const sequence = [start, start + 1, start + 2, '?', start + 4]
      const correct = start + 3
      const wrongAnswers = [correct - 1, correct + 1, correct + 2].filter(ans => ans !== correct).slice(0, 2)
      const allOptions = [correct, ...wrongAnswers].sort(() => Math.random() - 0.5)
      const correctIndex = allOptions.indexOf(correct)
      
      questions.push({
        type: 'sequence',
        question: 'Welk getal hoort op de plek van het vraagteken?',
        sequence: sequence,
        options: allOptions,
        correct: correctIndex
      })
    }
    return questions
  }

  const generateClockQuestions = () => {
    const times = [
      { hour: 3, minute: 0, text: '3 uur' },
      { hour: 7, minute: 30, text: 'half 8' },
      { hour: 12, minute: 0, text: '12 uur' },
      { hour: 9, minute: 30, text: 'half 10' },
      { hour: 6, minute: 0, text: '6 uur' }
    ]
    
    return times.map(time => ({
      type: 'clock',
      question: `Hoe laat is het?`,
      hour: time.hour,
      minute: time.minute,
      options: [time.text, 'andere tijd 1', 'andere tijd 2'],
      correct: 0
    }))
  }

  const [questions, setQuestions] = useState(generateQuestions())

  useEffect(() => {
    const newQuestions = generateQuestions() // Correct index wordt al in elke generator functie bepaald
    setQuestions(newQuestions)
    setCurrentQuestion(0)
    setScore(0)
    setGameComplete(false)
    setFeedback('')
    setDropZones({})
  }, [gameType, level])

  const handleAnswer = (answerIndex: number) => {
    setSelectedAnswer(answerIndex)
    const isCorrect = answerIndex === questions[currentQuestion].correct

    if (isCorrect) {
      setScore(score + 1)
      setFeedback('Super gedaan Isa! 🌟')
    } else {
      setFeedback('Bijna goed! Probeer het nog eens! 💪')
    }

    setTimeout(() => {
      if (currentQuestion + 1 >= questions.length) {
        const stars = Math.max(1, Math.floor((score / questions.length) * 3))
        updateProgress(world, level, stars)
        setGameComplete(true)
      } else {
        setCurrentQuestion(currentQuestion + 1)
        setSelectedAnswer(null)
        setFeedback('')
      }
    }, 2000)
  }

  const handleDragStart = (item: string) => {
    setDraggedItem(item)
  }

  const handleDrop = (zone: string) => {
    if (draggedItem) {
      setDropZones(prev => ({
        ...prev,
        [zone]: [...(prev[zone] || []), draggedItem]
      }))
      setDraggedItem(null)
    }
  }

  const currentQ = questions[currentQuestion]

  if (gameComplete) {
    const stars = Math.max(1, Math.floor((score / questions.length) * 3))
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="game-card text-center max-w-2xl">
          <div className="text-8xl mb-6 animate-bounce-gentle">🎉</div>
          <h1 className="text-child-large mb-4 text-purple-700">
            Fantastisch gerekend, Isa!
          </h1>
          <p className="text-child mb-6">
            Je hebt {score} van de {questions.length} sommen goed gemaakt!
          </p>
          
          <div className="flex justify-center mb-6">
            {[1, 2, 3].map(star => (
              <span 
                key={star}
                className={`text-6xl ${star <= stars ? 'star' : 'text-gray-300'}`}
              >
                ⭐
              </span>
            ))}
          </div>

          <TTSButton 
            text={`Fantastisch gerekend Isa! Je hebt ${score} van de ${questions.length} sommen goed gemaakt en ${stars} sterren verdiend!`}
            className="touch-button btn-green mb-6"
          >
            💬 Lees je resultaat
          </TTSButton>

          <div className="flex gap-4 justify-center">
            <button
              onClick={() => onNavigate('map')}
              className="touch-button btn-blue"
            >
              🗺️ Terug naar Kaart
            </button>
            <button
              onClick={() => window.location.reload()}
              className="touch-button btn-green"
            >
              🔄 Nog een keer
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => onNavigate('map')}
          className="touch-button btn-purple"
        >
          ← Terug
        </button>
        <div className="text-center">
          <div className="text-child font-bold text-purple-700">
            🔢 Rekenen - Level {level}
          </div>
          <div className="text-sm text-gray-600">
            Vraag {currentQuestion + 1} van {questions.length}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="star">⭐</span>
          <span className="text-child font-bold text-yellow-600">{score}</span>
        </div>
      </div>

      {/* Game Type Selector */}
      <div className="flex justify-center mb-8 overflow-x-auto">
        <div className="flex gap-2 bg-white rounded-2xl p-2 min-w-max">
          {GAME_TYPES.map(type => (
            <button
              key={type}
              onClick={() => setGameType(type)}
              className={`touch-button ${
                gameType === type ? 'btn-orange' : 'bg-gray-100 text-gray-700'
              }`}
            >
              {type === 'splitting' && '🍎'}
              {type === 'addition' && '➕'}
              {type === 'subtraction' && '➖'}
              {type === 'sequence' && '🔢'}
              {type === 'clock' && '🕐'}
            </button>
          ))}
        </div>
      </div>

      {/* Vraag */}
      <div className="game-card max-w-4xl mx-auto">
        <div className="w-full bg-gray-200 rounded-full h-4 mb-6">
          <div 
            className="bg-gradient-to-r from-orange-400 to-red-500 h-4 rounded-full transition-all duration-500"
            style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          ></div>
        </div>

        {currentQ && (
          <>
            <div className="text-center mb-8">
              <h2 className="text-child-large mb-4 text-purple-700">
                {currentQ.question}
              </h2>
              
              <TTSButton 
                text={currentQ.question}
                className="touch-button btn-blue"
              >
                💬 Lees de vraag
              </TTSButton>
            </div>

            {/* Splitting Game - Drag & Drop */}
            {currentQ.type === 'splitting' && (
              <div className="space-y-6">
                {/* Visuele weergave */}
                <div className="text-center">
                  <div className="text-6xl mb-4">{currentQ.total}</div>
                  <div className="grid grid-cols-5 gap-2 max-w-md mx-auto mb-6">
                    {Array.from({length: currentQ.total}, (_, i) => (
                      <div key={i} className="text-4xl">🍎</div>
                    ))}
                  </div>
                </div>

                {/* Drop zones */}
                <div className="grid grid-cols-2 gap-8">
                  <div 
                    className="drop-zone"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDrop('basket1')}
                  >
                    <div className="text-center">
                      <div className="text-6xl mb-2">🧺</div>
                      <div className="text-child">Mandje 1</div>
                      <div className="text-child-large font-bold">
                        {dropZones.basket1?.length || 0}
                      </div>
                    </div>
                  </div>
                  <div 
                    className="drop-zone"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDrop('basket2')}
                  >
                    <div className="text-center">
                      <div className="text-6xl mb-2">🧺</div>
                      <div className="text-child">Mandje 2</div>
                      <div className="text-child-large font-bold">
                        {dropZones.basket2?.length || 0}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Draggable apples */}
                <div className="flex flex-wrap justify-center gap-2">
                  {Array.from({length: currentQ.total}, (_, i) => (
                    <div
                      key={i}
                      className="draggable text-4xl cursor-grab"
                      draggable
                      onDragStart={() => handleDragStart(`apple-${i}`)}
                    >
                      🍎
                    </div>
                  ))}
                </div>

                <div className="text-center">
                  <button
                    onClick={() => {
                      const basket1Count = dropZones.basket1?.length || 0
                      const basket2Count = dropZones.basket2?.length || 0
                      const isCorrect = basket1Count + basket2Count === currentQ.total && 
                                       basket1Count > 0 && basket2Count > 0
                      handleAnswer(isCorrect ? 0 : 1)
                    }}
                    className="touch-button btn-green"
                  >
                    ✅ Controleer
                  </button>
                </div>
              </div>
            )}

            {/* Multiple Choice Questions */}
            {currentQ.type !== 'splitting' && currentQ.options && (
              <>
                {/* Visuele ondersteuning voor optellen/aftrekken */}
                {(currentQ.type === 'addition' || currentQ.type === 'subtraction') && (
                  <div className="text-center mb-6">
                    <div className="text-6xl mb-4">
                      {currentQ.type === 'addition' ? '➕' : '➖'}
                    </div>
                    <div className="flex justify-center items-center gap-4 mb-4">
                      <div className="flex gap-1">
                        {Array.from({length: currentQ.a}, (_, i) => (
                          <span key={i} className="text-2xl">🔵</span>
                        ))}
                      </div>
                      <span className="text-4xl">
                        {currentQ.type === 'addition' ? '➕' : '➖'}
                      </span>
                      <div className="flex gap-1">
                        {Array.from({length: currentQ.b}, (_, i) => (
                          <span key={i} className="text-2xl">🔴</span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Sequence visualization */}
                {currentQ.type === 'sequence' && (
                  <div className="flex justify-center items-center gap-4 mb-6">
                    {currentQ.sequence.map((num, index) => (
                      <div 
                        key={index}
                        className={`w-16 h-16 rounded-full flex items-center justify-center text-child-large font-bold ${
                          num === '?' ? 'bg-yellow-200 text-yellow-800' : 'bg-blue-200 text-blue-800'
                        }`}
                      >
                        {num}
                      </div>
                    ))}
                  </div>
                )}

                {/* Clock visualization */}
                {currentQ.type === 'clock' && (
                  <div className="text-center mb-6">
                    <div className="text-8xl mb-4">🕐</div>
                    <div className="text-child">
                      Wijzers staan op {currentQ.hour}:{currentQ.minute === 0 ? '00' : currentQ.minute}
                    </div>
                  </div>
                )}

                {/* Answer options */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  {currentQ.options.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => handleAnswer(index)}
                      disabled={selectedAnswer !== null}
                      className={`touch-button text-child-large p-8 ${
                        selectedAnswer === null 
                          ? 'btn-yellow hover:scale-105' 
                          : selectedAnswer === index
                            ? index === currentQ.correct 
                              ? 'btn-green' 
                              : 'btn-orange'
                            : index === currentQ.correct
                              ? 'btn-green'
                              : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Feedback */}
            {feedback && (
              <div className={`text-center p-4 rounded-2xl ${
                feedback.includes('Super') ? 'feedback-success' : 'feedback-error'
              }`}>
                <div className="text-4xl mb-2">
                  {feedback.includes('Super') ? '🌟' : '💪'}
                </div>
                <TTSButton 
                  text={feedback}
                  className="touch-button btn-yellow"
                >
                  💬 {feedback}
                </TTSButton>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}