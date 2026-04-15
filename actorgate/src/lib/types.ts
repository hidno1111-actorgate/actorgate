// src/lib/types.ts
export type Role = 'coach' | 'actor'

export interface Profile {
  id: string
  email: string
  name: string | null
  role: Role
  created_at: string
}

export interface Actor {
  id: string
  profile_id: string
  coach_id: string
  current_work: string | null
  created_at: string
  profile?: Profile
}

export interface Discovery {
  num: string
  title: string
  content: string
  quote?: string
}

export interface BookConnection {
  chapter: string
  tag: string
  subtitle: string
  book_quote?: string
  content: string
}

export interface TrainingStep {
  content: string
  check?: string
}

export interface Training {
  title: string
  steps: TrainingStep[]
}

export interface NextPreview {
  title: string
  items: { content: string; tip?: string }[]
  questions?: string[]
}

export interface Log {
  id: string
  actor_id: string
  coach_id: string
  session_number: number
  work_title: string
  session_date: string
  tags: string[]
  dialogue: string | null
  discoveries: Discovery[]
  book_connections: BookConnection[]
  trainings: Training[]
  next_preview: NextPreview | null
  memo: string | null
  published: boolean
  created_at: string
  updated_at: string
  actor?: Actor
}
