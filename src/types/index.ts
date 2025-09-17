export interface Player {
  id: number
  name: string
  position: 'GK' | 'DEF' | 'MID' | 'FWD'
  team: Team
  price: number
  totalPoints?: number
  form?: number
  selectedBy?: number
  expectedPoints: number
  confidence?: number
  stats?: PlayerStats
}

export interface Team {
  id: number
  name: string
  shortName: string
  strength: number
  strengthAttack: number
  strengthDefence: number
  strengthOverall: number
}

export interface PlayerStats {
  goals: number
  assists: number
  cleanSheets: number
  goalsConceded: number
  ownGoals: number
  penaltiesSaved: number
  penaltiesMissed: number
  yellowCards: number
  redCards: number
  saves: number
  bonus: number
  bps: number
  influence: number
  creativity: number
  threat: number
  ict_index: number
  expectedGoals: number
  expectedAssists: number
  expectedGoalInvolvements: number
  expectedGoalsConceded: number
}

export interface Fixture {
  id: number
  homeTeam: Team
  awayTeam: Team
  homeTeamScore: number | null
  awayTeamScore: number | null
  difficulty: number
  kickoffTime: string
  finished: boolean
  gameweek: number
}

export interface Prediction {
  playerId: number
  gameweek: number
  expectedPoints: number
  confidence: number
  factors: {
    fixture: number
    form: number
    xG: number
    xA: number
    minutes: number
  }
}

export interface TransferRecommendation {
  playerOut: Player
  playerIn: Player
  expectedPointsGain: number
  cost: number
  reason: string
}

export interface CaptainRecommendation {
  player: Player
  expectedPoints: number
  confidence: number
  reasoning: string[]
}

export interface PriceChange {
  playerId: number
  name: string
  currentPrice: number
  predictedChange: number
  confidence: number
  reason: string
}
