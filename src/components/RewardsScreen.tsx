'use client'

import { useState } from 'react'
import { Screen } from '@/app/page'
import { useGame } from '@/contexts/GameContext'
import TTSButton from './TTSButton'

interface RewardsScreenProps {
  onNavigate: (screen: Screen) => void
}

const AVAILABLE_STICKERS = [
  { id: 'unicorn1', emoji: '🦄', name: 'Regenboog Eenhoorn', cost: 50 },
  { id: 'mermaid1', emoji: '🧜‍♀️', name: 'Zeemeermin Prinses', cost: 60 },
  { id: 'pet1', emoji: '🐕', name: 'Lieve Puppy', cost: 40 },
  { id: 'farm1', emoji: '🐄', name: 'Vrolijke Koe', cost: 45 },
  { id: 'sport1', emoji: '⚽', name: 'Voetbal Kampioen', cost: 55 },
  { id: 'star1', emoji: '⭐', name: 'Gouden Ster', cost: 30 },
  { id: 'heart1', emoji: '💖', name: 'Roze Hart', cost: 35 },
  { id: 'rainbow1', emoji: '🌈', name: 'Magische Regenboog', cost: 70 }
]

const AVAILABLE_PUZZLES = [
  { id: 'puzzle1', emoji: '🧩', name: 'Eenhoorn Puzzel', cost: 100 },
  { id: 'puzzle2', emoji: '🧩', name: 'Zeemeermin Puzzel', cost: 120 },
  { id: 'puzzle3', emoji: '🧩', name: 'Huisdieren Puzzel', cost: 90 },
  { id: 'puzzle4', emoji: '🧩', name: 'Boerderij Puzzel', cost: 95 }
]

const COLORING_PAGES = [
  { id: 'color1', emoji: '🎨', name: 'Eenhoorn Kleurplaat', cost: 80 },
  { id: 'color2', emoji: '🎨', name: 'Zeemeermin Kleurplaat', cost: 85 },
  { id: 'color3', emoji: '🎨', name: 'Huisdieren Kleurplaat', cost: 75 },
  { id: 'color4', emoji: '🎨', name: 'Boerderij Kleurplaat', cost: 80 }
]

export default function RewardsScreen({ onNavigate }: RewardsScreenProps) {
  const [activeTab, setActiveTab] = useState<'stickers' | 'puzzles' | 'coloring'>('stickers')
  const [showPurchase, setShowPurchase] = useState<string | null>(null)
  const { stats, addReward, unlockReward } = useGame()

  const purchaseItem = (item: any, type: 'sticker' | 'puzzle' | 'coloring') => {
    if (stats.totalCoins >= item.cost) {
      addReward('coins', -item.cost) // Aftrekken van coins
      unlockReward(type === 'sticker' ? 'sticker' : 'puzzle', item.id)
      setShowPurchase(null)
    }
  }

  const isUnlocked = (itemId: string, type: 'sticker' | 'puzzle') => {
    return type === 'sticker' 
      ? stats.unlockedStickers.includes(itemId)
      : stats.unlockedPuzzles.includes(itemId)
  }

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => onNavigate('menu')}
          className="touch-button btn-purple"
        >
          ← Terug naar Menu
        </button>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="star">⭐</span>
            <span className="text-child font-bold text-yellow-600">
              {stats.totalStars}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🪙</span>
            <span className="text-child font-bold text-orange-600">
              {stats.totalCoins}
            </span>
          </div>
        </div>
      </div>

      {/* Titel */}
      <div className="text-center mb-8">
        <h1 className="text-child-large mb-4 text-purple-700">
          Mijn Beloningen 🎁
        </h1>
        <TTSButton 
          text="Welkom bij je beloningen! Hier kun je stickers, puzzels en kleurplaten kopen met je verdiende muntjes!"
          className="touch-button btn-pink"
        >
         💬 Lees uitleg
        </TTSButton>
      </div>

      {/* Tabs */}
      <div className="flex justify-center mb-8">
        <div className="flex gap-2 bg-white rounded-2xl p-2">
          <button
            onClick={() => setActiveTab('stickers')}
            className={`touch-button ${
              activeTab === 'stickers' ? 'btn-pink' : 'bg-gray-100 text-gray-700'
            }`}
          >
            🌟 Stickers
          </button>
          <button
            onClick={() => setActiveTab('puzzles')}
            className={`touch-button ${
              activeTab === 'puzzles' ? 'btn-blue' : 'bg-gray-100 text-gray-700'
            }`}
          >
            🧩 Puzzels
          </button>
          <button
            onClick={() => setActiveTab('coloring')}
            className={`touch-button ${
              activeTab === 'coloring' ? 'btn-green' : 'bg-gray-100 text-gray-700'
            }`}
          >
            🎨 Kleurplaten
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto">
        {/* Stickers Tab */}
        {activeTab === 'stickers' && (
          <div className="tablet-grid">
            {AVAILABLE_STICKERS.map(sticker => {
              const unlocked = isUnlocked(sticker.id, 'sticker')
              const canAfford = stats.totalCoins >= sticker.cost
              
              return (
                <div
                  key={sticker.id}
                  className={`game-card text-center transition-all ${
                    unlocked ? 'bg-green-50 border-green-200' : 
                    canAfford ? 'hover:scale-105 cursor-pointer' : 'opacity-50'
                  }`}
                  onClick={() => !unlocked && canAfford && setShowPurchase(sticker.id)}
                >
                  <div className={`text-8xl mb-4 ${unlocked ? 'animate-sparkle' : ''}`}>
                    {unlocked ? sticker.emoji : '🔒'}
                  </div>
                  <h3 className="text-child-large mb-2 text-purple-700">
                    {sticker.name}
                  </h3>
                  
                  {unlocked ? (
                    <div className="feedback-success">
                      <div className="text-2xl mb-2">✅</div>
                      <div className="text-child font-bold">Ontgrendeld!</div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-2xl">🪙</span>
                        <span className="text-child font-bold text-orange-600">
                          {sticker.cost}
                        </span>
                      </div>
                      {canAfford ? (
                        <button
                          onClick={() => setShowPurchase(sticker.id)}
                          className="touch-button btn-yellow w-full"
                        >
                          💰 Kopen
                        </button>
                      ) : (
                        <div className="text-child text-gray-500">
                          Niet genoeg muntjes
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Puzzles Tab */}
        {activeTab === 'puzzles' && (
          <div className="tablet-grid">
            {AVAILABLE_PUZZLES.map(puzzle => {
              const unlocked = isUnlocked(puzzle.id, 'puzzle')
              const canAfford = stats.totalCoins >= puzzle.cost
              
              return (
                <div
                  key={puzzle.id}
                  className={`game-card text-center transition-all ${
                    unlocked ? 'bg-blue-50 border-blue-200' : 
                    canAfford ? 'hover:scale-105 cursor-pointer' : 'opacity-50'
                  }`}
                  onClick={() => !unlocked && canAfford && setShowPurchase(puzzle.id)}
                >
                  <div className={`text-8xl mb-4 ${unlocked ? 'animate-bounce-gentle' : ''}`}>
                    {unlocked ? puzzle.emoji : '🔒'}
                  </div>
                  <h3 className="text-child-large mb-2 text-blue-700">
                    {puzzle.name}
                  </h3>
                  
                  {unlocked ? (
                    <div className="feedback-success">
                      <div className="text-2xl mb-2">✅</div>
                      <div className="text-child font-bold">Ontgrendeld!</div>
                      <button className="touch-button btn-blue mt-3">
                        🎮 Spelen
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-2xl">🪙</span>
                        <span className="text-child font-bold text-orange-600">
                          {puzzle.cost}
                        </span>
                      </div>
                      {canAfford ? (
                        <button
                          onClick={() => setShowPurchase(puzzle.id)}
                          className="touch-button btn-yellow w-full"
                        >
                          💰 Kopen
                        </button>
                      ) : (
                        <div className="text-child text-gray-500">
                          Niet genoeg muntjes
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Coloring Tab */}
        {activeTab === 'coloring' && (
          <div className="tablet-grid">
            {COLORING_PAGES.map(page => {
              const unlocked = isUnlocked(page.id, 'puzzle') // Gebruik puzzle array voor kleurplaten
              const canAfford = stats.totalCoins >= page.cost
              
              return (
                <div
                  key={page.id}
                  className={`game-card text-center transition-all ${
                    unlocked ? 'bg-green-50 border-green-200' : 
                    canAfford ? 'hover:scale-105 cursor-pointer' : 'opacity-50'
                  }`}
                  onClick={() => !unlocked && canAfford && setShowPurchase(page.id)}
                >
                  <div className={`text-8xl mb-4 ${unlocked ? 'animate-wiggle' : ''}`}>
                    {unlocked ? page.emoji : '🔒'}
                  </div>
                  <h3 className="text-child-large mb-2 text-green-700">
                    {page.name}
                  </h3>
                  
                  {unlocked ? (
                    <div className="feedback-success">
                      <div className="text-2xl mb-2">✅</div>
                      <div className="text-child font-bold">Ontgrendeld!</div>
                      <button className="touch-button btn-green mt-3">
                        🖍️ Kleuren
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-2xl">🪙</span>
                        <span className="text-child font-bold text-orange-600">
                          {page.cost}
                        </span>
                      </div>
                      {canAfford ? (
                        <button
                          onClick={() => setShowPurchase(page.id)}
                          className="touch-button btn-yellow w-full"
                        >
                          💰 Kopen
                        </button>
                      ) : (
                        <div className="text-child text-gray-500">
                          Niet genoeg muntjes
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Purchase Modal */}
      {showPurchase && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6">
          <div className="game-card max-w-md w-full text-center">
            <div className="text-6xl mb-4">💰</div>
            <h3 className="text-child-large mb-4 text-purple-700">
              Wil je dit kopen?
            </h3>
            
            {(() => {
              const allItems = [...AVAILABLE_STICKERS, ...AVAILABLE_PUZZLES, ...COLORING_PAGES]
              const item = allItems.find(i => i.id === showPurchase)
              if (!item) return null
              
              return (
                <>
                  <div className="text-6xl mb-4">{item.emoji}</div>
                  <p className="text-child mb-4">{item.name}</p>
                  <div className="flex items-center justify-center gap-2 mb-6">
                    <span className="text-2xl">🪙</span>
                    <span className="text-child font-bold text-orange-600">
                      {item.cost}
                    </span>
                  </div>
                  
                  <div className="flex gap-4">
                    <button
                      onClick={() => setShowPurchase(null)}
                      className="touch-button bg-gray-200 text-gray-700 flex-1"
                    >
                      ❌ Annuleren
                    </button>
                    <button
                      onClick={() => {
                        const type = AVAILABLE_STICKERS.includes(item as any) ? 'sticker' : 
                                   AVAILABLE_PUZZLES.includes(item as any) ? 'puzzle' : 'coloring'
                        purchaseItem(item, type as any)
                      }}
                      className="touch-button btn-green flex-1"
                    >
                      ✅ Kopen
                    </button>
                  </div>
                </>
              )
            })()}
          </div>
        </div>
      )}

      {/* Achievement Summary */}
      <div className="game-card max-w-2xl mx-auto mt-8 text-center">
        <h3 className="text-child-large mb-4 text-purple-700">
          Jouw Verzameling 📊
        </h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="text-4xl mb-2">🌟</div>
            <div className="text-child font-bold text-pink-600">
              {stats.unlockedStickers.length}
            </div>
            <div className="text-sm text-gray-600">Stickers</div>
          </div>
          <div>
            <div className="text-4xl mb-2">🧩</div>
            <div className="text-child font-bold text-blue-600">
              {stats.unlockedPuzzles.length}
            </div>
            <div className="text-sm text-gray-600">Puzzels & Kleurplaten</div>
          </div>
          <div>
            <div className="text-4xl mb-2">🪙</div>
            <div className="text-child font-bold text-orange-600">
              {stats.totalCoins}
            </div>
            <div className="text-sm text-gray-600">Muntjes Over</div>
          </div>
        </div>
      </div>
    </div>
  )
}