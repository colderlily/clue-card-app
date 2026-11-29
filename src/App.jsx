import { useEffect, useState } from 'react'

const CARD_GROUPS = [
  {
    id: 'people',
    title: 'People',
    description: 'Who might have done it?',
    cards: [
      { id: 'miss-scarlet', name: 'Miss Scarlet' },
      { id: 'colonel-mustard', name: 'Colonel Mustard' },
      { id: 'mrs-white', name: 'Mrs. White' },
      { id: 'mr-green', name: 'Mr. Green' },
      { id: 'mrs-peacock', name: 'Mrs. Peacock' },
      { id: 'professor-plum', name: 'Professor Plum' },
    ],
  },
  {
    id: 'rooms',
    title: 'Rooms',
    description: 'Where could it have happened?',
    cards: [
      { id: 'kitchen', name: 'Kitchen' },
      { id: 'ballroom', name: 'Ballroom' },
      { id: 'conservatory', name: 'Conservatory' },
      { id: 'dining-room', name: 'Dining Room' },
      { id: 'billiard-room', name: 'Billiard Room' },
      { id: 'library', name: 'Library' },
      { id: 'lounge', name: 'Lounge' },
      { id: 'hall', name: 'Hall' },
      { id: 'study', name: 'Study' },
    ],
  },
  {
    id: 'weapons',
    title: 'Weapons',
    description: 'What was the weapon?',
    cards: [
      { id: 'candlestick', name: 'Candlestick' },
      { id: 'knife', name: 'Knife' },
      { id: 'lead-pipe', name: 'Lead Pipe' },
      { id: 'revolver', name: 'Revolver' },
      { id: 'rope', name: 'Rope' },
      { id: 'wrench', name: 'Wrench' },
    ],
  },
]

const STORAGE_KEY = 'clue-card-tracker-progress'
const ALL_CARD_IDS = new Set(CARD_GROUPS.flatMap((group) => group.cards.map((card) => card.id)))
const TOTAL_CARDS = ALL_CARD_IDS.size

function readProgress() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (!saved) return { checkedIds: [], error: '' }

    const parsed = JSON.parse(saved)
    if (!Array.isArray(parsed)) {
      throw new Error('Saved progress is not a list of cards')
    }

    return {
      checkedIds: parsed.filter((id) => typeof id === 'string' && ALL_CARD_IDS.has(id)),
      error: '',
    }
  } catch (error) {
    console.error('Unable to load saved Clue progress:', error)
    return {
      checkedIds: [],
      error: 'Saved progress could not be loaded. Your new checks may not be retained.',
    }
  }
}

function App() {
  const [initialProgress] = useState(readProgress)
  const [checkedCards, setCheckedCards] = useState(() => new Set(initialProgress.checkedIds))
  const [storageError, setStorageError] = useState(initialProgress.error)
  const checkedCount = checkedCards.size
  const progressPercent = Math.round((checkedCount / TOTAL_CARDS) * 100)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...checkedCards]))
      setStorageError('')
    } catch (error) {
      console.error('Unable to save Clue progress:', error)
      setStorageError('Progress could not be saved in this browser.')
    }
  }, [checkedCards])

  function toggleCard(cardId) {
    setCheckedCards((current) => {
      const next = new Set(current)
      if (next.has(cardId)) {
        next.delete(cardId)
      } else {
        next.add(cardId)
      }
      return next
    })
  }

  function resetProgress() {
    setCheckedCards(new Set())
  }

  return (
    <main className="app">
      <header className="page-header">
        <p className="eyebrow"><span aria-hidden="true">✦</span> CASE NOTES</p>
        <h1>Clue tracker</h1>
        <p className="intro">Keep track of every card as you investigate.</p>
      </header>

      <section className="progress-panel" aria-label="Investigation progress">
        <div className="progress-copy">
          <div>
            <p className="progress-label">Your investigation</p>
            <p className="progress-count">
              <strong>{checkedCount}</strong>
              <span>of {TOTAL_CARDS} cards checked</span>
            </p>
          </div>
          <button
            className="reset-button"
            type="button"
            onClick={resetProgress}
            disabled={checkedCount === 0}
          >
            Reset
          </button>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-label="Cards checked"
          aria-valuemin={0}
          aria-valuemax={TOTAL_CARDS}
          aria-valuenow={checkedCount}
        >
          <span className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
        <p className="save-note">Your checks are saved in this browser.</p>
        {storageError && <p className="storage-error" role="status">{storageError}</p>}
      </section>

      <div className="card-groups">
        {CARD_GROUPS.map((group) => {
          const groupChecked = group.cards.filter((card) => checkedCards.has(card.id)).length

          return (
            <section className="category-panel" key={group.id} aria-labelledby={`${group.id}-title`}>
              <header className="category-header">
                <div>
                  <h2 id={`${group.id}-title`}>{group.title}</h2>
                  <p>{group.description}</p>
                </div>
                <span className="category-count" aria-label={`${groupChecked} of ${group.cards.length} checked`}>
                  {groupChecked}/{group.cards.length}
                </span>
              </header>
              <ul className="card-list">
                {group.cards.map((card) => (
                  <li key={card.id}>
                    <label className={`card-item${checkedCards.has(card.id) ? ' is-checked' : ''}`}>
                      <input
                        type="checkbox"
                        checked={checkedCards.has(card.id)}
                        onChange={() => toggleCard(card.id)}
                      />
                      <span className="card-name">{card.name}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>

      <footer className="page-footer">
        Classic Clue card checklist
      </footer>
    </main>
  )
}

export default App
