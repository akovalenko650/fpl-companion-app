// Real-time data service for FPL integration
export class DataService {
  private cache = new Map<string, { data: any; timestamp: number }>()
  private CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

  async fetchWithCache<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
    const cached = this.cache.get(key)
    const now = Date.now()

    if (cached && (now - cached.timestamp) < this.CACHE_DURATION) {
      return cached.data
    }

    try {
      const data = await fetcher()
      this.cache.set(key, { data, timestamp: now })
      return data
    } catch (error) {
      console.error(`Error fetching ${key}:`, error)
      throw error
    }
  }

  async getBootstrapData() {
    return this.fetchWithCache('bootstrap', async () => {
      const response = await fetch('https://fantasy.premierleague.com/api/bootstrap-static/')
      if (!response.ok) throw new Error('Failed to fetch bootstrap data')
      return await response.json()
    })
  }

  async getLiveData() {
    return this.fetchWithCache('live', async () => {
      const response = await fetch('https://fantasy.premierleague.com/api/event/live/')
      if (!response.ok) throw new Error('Failed to fetch live data')
      return await response.json()
    })
  }

  async getFixtures() {
    return this.fetchWithCache('fixtures', async () => {
      const response = await fetch('https://fantasy.premierleague.com/api/fixtures/')
      if (!response.ok) throw new Error('Failed to fetch fixtures')
      return await response.json()
    })
  }

  async getPlayerHistory(playerId: number) {
    return this.fetchWithCache(`player-${playerId}`, async () => {
      const response = await fetch(`https://fantasy.premierleague.com/api/element-summary/${playerId}/`)
      if (!response.ok) throw new Error('Failed to fetch player data')
      return await response.json()
    })
  }

  // Transform FPL API data to our format
  transformPlayerData(fplPlayer: any, fplTeam: any): any {
    return {
      id: fplPlayer.id,
      name: fplPlayer.web_name,
      position: this.getPositionFromElementType(fplPlayer.element_type),
      team: {
        id: fplTeam.id,
        name: fplTeam.name,
        shortName: fplTeam.short_name,
        strength: fplTeam.strength,
        strengthAttack: fplTeam.strength_attack_home,
        strengthDefence: fplTeam.strength_defence_home,
        strengthOverall: fplTeam.strength_overall_home
      },
      price: fplPlayer.now_cost,
      totalPoints: fplPlayer.total_points,
      form: fplPlayer.form,
      selectedBy: fplPlayer.selected_by_percent / 100,
      expectedPoints: this.calculateExpectedPoints(fplPlayer),
      confidence: this.calculateConfidence(fplPlayer),
      stats: {
        goals: fplPlayer.goals_scored,
        assists: fplPlayer.assists,
        cleanSheets: fplPlayer.clean_sheets,
        goalsConceded: fplPlayer.goals_conceded,
        ownGoals: fplPlayer.own_goals,
        penaltiesSaved: fplPlayer.penalties_saved,
        penaltiesMissed: fplPlayer.penalties_missed,
        yellowCards: fplPlayer.yellow_cards,
        redCards: fplPlayer.red_cards,
        saves: fplPlayer.saves,
        bonus: fplPlayer.bonus,
        bps: fplPlayer.bps,
        influence: fplPlayer.influence,
        creativity: fplPlayer.creativity,
        threat: fplPlayer.threat,
        ict_index: fplPlayer.ict_index,
        expectedGoals: fplPlayer.expected_goals,
        expectedAssists: fplPlayer.expected_assists,
        expectedGoalInvolvements: fplPlayer.expected_goal_involvements,
        expectedGoalsConceded: fplPlayer.expected_goals_conceded
      }
    }
  }

  private getPositionFromElementType(elementType: number): string {
    const positions = ['GK', 'DEF', 'MID', 'FWD']
    return positions[elementType - 1] || 'MID'
  }

  private calculateExpectedPoints(player: any): number {
    // Simple expected points calculation based on form and price
    const basePoints = player.form || 0
    const priceFactor = player.now_cost / 100
    return Math.round((basePoints + priceFactor) * 10) / 10
  }

  private calculateConfidence(player: any): number {
    let confidence = 0.5
    if (player.form >= 6) confidence += 0.2
    if (player.selected_by_percent >= 30) confidence += 0.1
    if (player.ict_index >= 7) confidence += 0.1
    return Math.min(confidence, 0.95)
  }
}

export const dataService = new DataService()
