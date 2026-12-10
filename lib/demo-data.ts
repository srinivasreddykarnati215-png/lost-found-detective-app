export type Item = {
  id: string
  title: string
  description: string
  date: string
  location: string
  type: 'Lost' | 'Found'
  category: string
  image: number
  photo?: string
  mine?: boolean
}

export const sampleItems: Item[] = [
  { id: 'LF-2048', title: 'Black wireless headphones', description: 'Over-ear headphones in a black carrying case.', date: 'Oct 24, 2024', location: 'University Library', type: 'Lost', category: 'Electronics', image: 0 },
  { id: 'LF-2047', title: 'Navy blue backpack', description: 'Canvas backpack with a small front pocket.', date: 'Oct 23, 2024', location: 'Student Center', type: 'Found', category: 'Bags', image: 1 },
  { id: 'LF-2046', title: 'Keys with leather keychain', description: 'A set of keys with a brown leather keychain.', date: 'Oct 22, 2024', location: 'Engineering Building', type: 'Found', category: 'Accessories', image: 2 },
  { id: 'LF-2045', title: 'Purple water bottle', description: 'Lavender insulated bottle with a silver lid.', date: 'Oct 21, 2024', location: 'Campus Gym', type: 'Lost', category: 'Personal items', image: 3 },
]

export const sampleMatches = [
  { id: 'match-1', lost: 'Black wireless headphones', found: 'Black over-ear headphones', score: 94, location: 'University Library', image: 0, detail: 'Similar color, category, and last seen location' },
  { id: 'match-2', lost: 'Navy student backpack', found: 'Navy blue backpack', score: 87, location: 'Student Center', image: 1, detail: 'Similar description and nearby location' },
  { id: 'match-3', lost: 'Purple water bottle', found: 'Lavender insulated bottle', score: 82, location: 'Campus Gym', image: 3, detail: 'Similar color, item type, and location' },
]
