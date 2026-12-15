import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'

import {type FeedTunerFn, type FeedViewPostsSlice} from '#/lib/api/feed-manip'
import {useSession} from '#/state/session'
import {IS_WEB} from '#/env'

export type ForYouTopicId =
  'science' | 'rights' | 'politics' | 'sports' | 'tech' | 'nature' | 'writing'

export interface ForYouTopic {
  id: ForYouTopicId
  label: string
  keywords: string[]
  authorHandles?: string[]
}

export const FOR_YOU_TOPICS: ForYouTopic[] = [
  {
    id: 'science',
    label: 'Science & Math',
    authorHandles: [
      'ada-lovelace.test',
      'charles-darwin.test',
      'michael-faraday.test',
      'mary-anning.test',
      'james-maxwell.test',
    ],
    keywords: [
      'science',
      'scientific',
      'math',
      'mathematical',
      'physics',
      'equation',
      'equations',
      'experiment',
      'experiments',
      'laboratory',
      'electric',
      'electrical',
      'electricity',
      'magnet',
      'magnetic',
      'magnetism',
      'electromagnetic',
      'apparatus',
      'electrode',
      'anode',
      'cathode',
      'bernoulli',
      'arithmetic',
      'species',
      'theory',
      'specimen',
      'specimens',
      'fossil',
      'saturn',
      'particle',
      'particles',
      'gas',
      'measurement',
    ],
  },
  {
    id: 'rights',
    label: 'Civil Rights',
    authorHandles: [
      'frederick-douglass.test',
      'sojourner-truth.test',
      'lucretia-mott.test',
    ],
    keywords: [
      'rights',
      'liberty',
      'freedom',
      'slavery',
      'enslaved',
      'abolition',
      'antislavery',
      'emancipation',
      'citizenship',
      'women',
      'woman',
      'womanhood',
      'suffrage',
      'seneca falls',
      'equal',
      'equality',
      'injustice',
      'oppression',
      'exclusion',
      'excluded',
      'prejudice',
      'amendment',
      'voting',
      'franchise',
      'conscience',
      'reform',
    ],
  },
  {
    id: 'politics',
    label: 'Politics & History',
    authorHandles: [
      'abraham-lincoln.test',
      'ulysses-grant.test',
      'william-gladstone.test',
      'benjamin-disraeli.test',
    ],
    keywords: [
      'parliament',
      'parliamentary',
      'president',
      'presidency',
      'prime minister',
      'government',
      'election',
      'elections',
      'electoral',
      'electorate',
      'constitution',
      'constitutional',
      'congress',
      'legislation',
      'legislative',
      'budget',
      'ballot',
      'voter',
      'diplomatic',
      'empire',
      'policy',
      'minister',
      'ministers',
      'federal',
      'civil war',
      'gettysburg',
      'vicksburg',
      'appomattox',
      'home rule',
      'bill',
      'law',
    ],
  },
  {
    id: 'sports',
    label: 'Sports & Athletics',
    authorHandles: ['young-tom-morris.test', 'tom-sayers.test'],
    keywords: [
      'championship',
      'golf',
      'links',
      'stroke',
      'strokes',
      'match play',
      'teeing',
      'prestwick',
      'st andrews',
      'boxing',
      'prizefighting',
      'ring',
      'fighter',
      'fought',
      'training',
      'spectators',
      'sport',
      'sports',
      'athlete',
      'athletics',
      'tournament',
    ],
  },
  {
    id: 'tech',
    label: 'Invention & Tech',
    keywords: [
      'analytical engine',
      'engine',
      'machine',
      'machinery',
      'jacquard',
      'loom',
      'symbols',
      'symbolically',
      'instructions',
      'operations',
      'apparatus',
      'instruments',
      'photographs',
      'algorithm',
      'software',
      'code',
      'computer',
      'computing',
      'invention',
      'engineering',
      'brass',
      'wire',
      'current',
    ],
  },
  {
    id: 'nature',
    label: 'Nature & Fossils',
    keywords: [
      'fossil',
      'fossils',
      'cliff',
      'cliffs',
      'coast',
      'stone',
      'reptile',
      'specimen',
      'specimens',
      'coral',
      'reefs',
      'barnacles',
      'orchids',
      'pollen',
      'flower',
      'earthworms',
      'soil',
      'animals',
      'animal',
      'beagle',
      'voyage',
      'yellowstone',
      'national park',
      'landscape',
      'scenery',
      'sea',
      'weather',
      'wind',
      'nature',
    ],
  },
  {
    id: 'writing',
    label: 'Writing & Press',
    keywords: [
      'published',
      'publication',
      'publications',
      'print',
      'narrative',
      'press',
      'north star',
      'novel',
      'fiction',
      'sybil',
      'memoirs',
      'book',
      'books',
      'paper',
      'notes',
      'notebooks',
      'letters',
      'lecture',
      'discourse',
      'speech',
      'speeches',
      'treatise',
      'written',
      'reader',
      'readers',
      'story',
      'music',
      'writing',
    ],
  },
]

const TOPIC_BY_ID = new Map<ForYouTopicId, ForYouTopic>(
  FOR_YOU_TOPICS.map(topic => [topic.id, topic]),
)

const STORAGE_KEY_PREFIX = 'oursky:forYouTopics'

function getStorageKey(did?: string) {
  return did ? `${STORAGE_KEY_PREFIX}:${did}` : STORAGE_KEY_PREFIX
}

function readStoredTopics(did?: string): ForYouTopicId[] {
  if (!IS_WEB) return []
  try {
    const raw = window.localStorage.getItem(getStorageKey(did))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (id): id is ForYouTopicId =>
        typeof id === 'string' && TOPIC_BY_ID.has(id as ForYouTopicId),
    )
  } catch {
    return []
  }
}

function writeStoredTopics(did: string | undefined, topics: ForYouTopicId[]) {
  if (!IS_WEB) return
  try {
    window.localStorage.setItem(getStorageKey(did), JSON.stringify(topics))
  } catch {}
}

function textMatchesKeyword(lowerText: string, keyword: string): boolean {
  const idx = lowerText.indexOf(keyword)
  if (idx === -1) return false
  const before = idx > 0 ? lowerText[idx - 1] : ' '
  const after =
    idx + keyword.length < lowerText.length
      ? lowerText[idx + keyword.length]
      : ' '
  const isWordChar = (ch: string) => /[a-z0-9]/i.test(ch)
  return !isWordChar(before) && !isWordChar(after)
}

export function sliceMatchesForYouTopics(
  slice: FeedViewPostsSlice,
  selectedTopics: ForYouTopicId[],
): boolean {
  if (selectedTopics.length === 0) return true
  if (slice.isFallbackMarker) return false

  for (const item of slice.items) {
    const handle = item.post.author.handle.toLowerCase()
    const text = (item.record.text || '').toLowerCase()

    for (const topicId of selectedTopics) {
      const topic = TOPIC_BY_ID.get(topicId)
      if (!topic) continue
      if (topic.authorHandles?.includes(handle)) {
        return true
      }
      if (topic.keywords.some(kw => textMatchesKeyword(text, kw))) {
        return true
      }
    }
  }

  return false
}

export function createForYouTopicsTuner(
  selectedTopics: ForYouTopicId[],
): FeedTunerFn {
  return (_tuner, slices) => {
    if (selectedTopics.length === 0) return slices
    return slices.filter(slice =>
      sliceMatchesForYouTopics(slice, selectedTopics),
    )
  }
}

interface ForYouTopicsContextValue {
  selectedTopics: ForYouTopicId[]
  toggleTopic: (id: ForYouTopicId) => void
  clearTopics: () => void
  isTopicSelected: (id: ForYouTopicId) => boolean
}

const ForYouTopicsContext = createContext<ForYouTopicsContextValue>({
  selectedTopics: [],
  toggleTopic: () => {},
  clearTopics: () => {},
  isTopicSelected: () => false,
})
ForYouTopicsContext.displayName = 'ForYouTopicsContext'

export function Provider({children}: React.PropsWithChildren<{}>) {
  const {currentAccount} = useSession()
  const did = currentAccount?.did
  const [selectedTopics, setSelectedTopics] = useState<ForYouTopicId[]>(() =>
    readStoredTopics(did),
  )

  useEffect(() => {
    setSelectedTopics(readStoredTopics(did))
  }, [did])

  const toggleTopic = useCallback(
    (id: ForYouTopicId) => {
      setSelectedTopics(prev => {
        const next = prev.includes(id)
          ? prev.filter(item => item !== id)
          : [...prev, id]
        writeStoredTopics(did, next)
        return next
      })
    },
    [did],
  )

  const clearTopics = useCallback(() => {
    setSelectedTopics([])
    writeStoredTopics(did, [])
  }, [did])

  const isTopicSelected = useCallback(
    (id: ForYouTopicId) => selectedTopics.includes(id),
    [selectedTopics],
  )

  return (
    <ForYouTopicsContext.Provider
      value={{
        selectedTopics,
        toggleTopic,
        clearTopics,
        isTopicSelected,
      }}>
      {children}
    </ForYouTopicsContext.Provider>
  )
}

export function useForYouTopics() {
  return useContext(ForYouTopicsContext)
}
