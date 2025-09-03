'use client'

import { useState, useEffect } from 'react'
import { Screen } from '@/app/page'
import { useGame } from '@/contexts/GameContext'
import TTSButton from './TTSButton'

interface ReadingGameProps {
  world: string
  level: number
  onNavigate: (screen: Screen) => void
}

// AVI M3 naar E3 woordenlijsten
const READING_CONTENT = {
  // AVI M3 - korte woorden, eenvoudige klanken
  m3: {
    words: ['zon', 'koe', 'rent', 'spin', 'boom', 'huis', 'auto', 'bal', 'pop', 'vis'],
    sentences: [
      'De zon schijnt.',
      'Een koe in de wei.',
      'De hond rent hard.',
      'Een spin in het web.',
      'De boom is groot.'
    ],
    stories: [
      {
        title: 'Tom en de bal',
        text: 'Tom heeft een bal. De bal is rood. Tom gooit de bal. De bal rolt weg.',
        question: 'Welke kleur heeft de bal?',
        options: ['rood', 'blauw', 'groen'],
        correct: 0
      }
    ]
  },
  // AVI E3 - langere woorden, tweelettergrepige woorden
  e3: {
    words: ['stoel', 'vogel', 'wang', 'bank', 'tafel', 'bloem', 'water', 'brood', 'school', 'fiets'],
    sentences: [
      'De vogel zit op de tak.',
      'Mama zet brood op tafel.',
      'Ik ga naar school met de fiets.',
      'De bloem staat in de tuin.',
      'Papa zit op de bank.'
    ],
    stories: [
      {
        title: 'Lisa en de vogel',
        text: 'Lisa ziet een vogel. De vogel zit op een tak. De vogel zingt een lied. Lisa luistert naar het mooie geluid.',
        question: 'Waar zit de vogel?',
        options: ['op een tak', 'in het water', 'op de grond'],
        correct: 0
      }
    ]
  }
}

const GAME_TYPES = ['letters', 'words', 'sentences', 'stories']

export default function ReadingGame({ world, level, onNavigate }: ReadingGameProps) {
  const [gameType, setGameType] = useState<string>('letters')
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [score, setScore] = useState(0)
  const [gameComplete, setGameComplete] = useState(false)
  const [feedback, setFeedback] = useState<string>('')
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const { updateProgress, settings } = useGame()

  // Bepaal AVI niveau op basis van level
  const aviLevel = level <= 2 ? 'm3' : 'e3'
  const content = READING_CONTENT[aviLevel]

  // Genereer vragen op basis van game type
  const generateQuestions = () => {
    switch (gameType) {
      case 'letters':
        return generateLetterQuestions()
      case 'words':
        return generateWordQuestions()
      case 'sentences':
        return generateSentenceQuestions()
      case 'stories':
        return content.stories
      default:
        return []
    }
  }

  const generateLetterQuestions = () => {
    const letters = ['a', 'e', 'i', 'o', 'u', 'm', 'n', 'r', 's', 't']
    return letters.slice(0, 5).map(letter => ({
      type: 'letter',
      letter: letter,
      question: `Klik op de letter "${letter.toUpperCase()}"`,
      options: [letter, 'x', 'z', 'q'].sort(() => Math.random() - 0.5),
      correct: 0
    }))
  }

  const generateWordQuestions = () => {
    return content.words.slice(0, 5).map((word, index) => {
      const correctAnswer = word
      const wrongAnswers = content.words.filter(w => w !== word).slice(0, 2)
      const allOptions = [correctAnswer, ...wrongAnswers].sort(() => Math.random() - 0.5)
      const correctIndex = allOptions.indexOf(correctAnswer)
      
      return {
        type: 'word',
        word: word,
        question: `Welk plaatje hoort bij "${word}"?`,
        options: allOptions,
        correct: correctIndex
      }
    })
  }

  const generateSentenceQuestions = () => {
    return content.sentences.slice(0, 3).map((sentence, index) => ({
      type: 'sentence',
      sentence: sentence,
      question: 'Welk plaatje hoort bij deze zin?',
      options: ['Juist plaatje', 'Fout plaatje 1', 'Fout plaatje 2'],
      correct: 0
    }))
  }

  const [questions, setQuestions] = useState(generateQuestions())

  useEffect(() => {
    const newQuestions = generateQuestions()
    setQuestions(newQuestions)
    setCurrentQuestion(0)
    setScore(0)
    setGameComplete(false)
    setFeedback('')
  }, [gameType, level])

  const handleAnswer = (answerIndex: number) => {
    setSelectedAnswer(answerIndex)
    const isCorrect = answerIndex === questions[currentQuestion].correct

    if (isCorrect) {
      setScore(score + 1)
      setFeedback('Goed gedaan Isa! 🌟')
    } else {
      setFeedback('Probeer het nog eens! 💪')
    }

    setTimeout(() => {
      if (currentQuestion + 1 >= questions.length) {
        // Spel voltooid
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

  const currentQ = questions[currentQuestion]

  if (gameComplete) {
    const stars = Math.max(1, Math.floor((score / questions.length) * 3))
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="game-card text-center max-w-2xl">
          <div className="text-8xl mb-6 animate-bounce-gentle">🎉</div>
          <h1 className="text-child-large mb-4 text-purple-700">
            Geweldig gedaan, Isa!
          </h1>
          <p className="text-child mb-6">
            Je hebt {score} van de {questions.length} vragen goed beantwoord!
          </p>
          
          {/* Sterren */}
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
            text={`Geweldig gedaan Isa! Je hebt ${score} van de ${questions.length} vragen goed beantwoord en ${stars} sterren verdiend!`}
            className="touch-button btn-green mb-6"
          >
            🔊 Luister naar je resultaat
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
            📚 Lezen - Level {level}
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
      <div className="flex justify-center mb-8">
        <div className="flex gap-2 bg-white rounded-2xl p-2">
          {GAME_TYPES.map(type => (
            <button
              key={type}
              onClick={() => setGameType(type)}
              className={`touch-button ${
                gameType === type ? 'btn-pink' : 'bg-gray-100 text-gray-700'
              }`}
            >
              {type === 'letters' && '🔤'}
              {type === 'words' && '📝'}
              {type === 'sentences' && '📖'}
              {type === 'stories' && '📚'}
            </button>
          ))}
        </div>
      </div>

      {/* Vraag */}
      <div className="game-card max-w-4xl mx-auto">
        {/* Voortgangsbalk */}
        <div className="w-full bg-gray-200 rounded-full h-4 mb-6">
          <div 
            className="bg-gradient-to-r from-pink-400 to-purple-500 h-4 rounded-full transition-all duration-500"
            style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          ></div>
        </div>

        {currentQ && (
          <>
            {/* Vraag tekst */}
            <div className="text-center mb-8">
              <h2 className="text-child-large mb-4 text-purple-700">
                {currentQ.question || currentQ.title}
              </h2>
              
              {currentQ.text && (
                <div className="game-card bg-blue-50 mb-6">
                  <p className="text-child leading-relaxed">{currentQ.text}</p>
                </div>
              )}

              <TTSButton 
                text={currentQ.question || currentQ.text || ''}
                className="touch-button btn-blue"
              >
                💬 Lees de vraag
              </TTSButton>
            </div>

            {/* Antwoordopties */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {currentQ.options?.map((option, index) => (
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
                  {gameType === 'letters' && (
                    <span className="text-6xl">{option.toUpperCase()}</span>
                  )}
                  {gameType === 'words' && (
                    <div>
                      <div className="text-4xl mb-2">
                        {option === 'zon' && '☀️'}
                        {option === 'koe' && '🐄'}
                        {option === 'spin' && '🕷️'}
                        {option === 'boom' && '🌳'}
                        {option === 'huis' && '🏠'}
                        {option === 'auto' && '🚗'}
                        {option === 'bal' && '⚽'}
                        {option === 'pop' && '🪆'}
                        {option === 'vis' && '🐟'}
                        {option === 'stoel' && '🪑'}
                        {option === 'vogel' && '🐦'}
                        {option === 'bloem' && '🌸'}
                        {option === 'water' && '💧'}
                        {option === 'brood' && '🍞'}
                        {option === 'school' && '🏫'}
                        {option === 'fiets' && '🚲'}
                        {!['zon', 'koe', 'spin', 'boom', 'huis', 'auto', 'bal', 'pop', 'vis', 'stoel', 'vogel', 'bloem', 'water', 'brood', 'school', 'fiets'].includes(option) && '❓'}
                      </div>
                      <span>{option}</span>
                    </div>
                  )}
                  {(gameType === 'sentences' || gameType === 'stories') && (
                    <div>
                      <div className="text-4xl mb-2">
                        {index === 0 && '✅'}
                        {index === 1 && '❌'}
                        {index === 2 && '❓'}
                      </div>
                      <span>Optie {index + 1}</span>
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Feedback */}
            {feedback && (
              <div className={`text-center p-4 rounded-2xl ${
                feedback.includes('Goed') ? 'feedback-success' : 'feedback-error'
              }`}>
                <div className="text-4xl mb-2">
                  {feedback.includes('Goed') ? '🌟' : '💪'}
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