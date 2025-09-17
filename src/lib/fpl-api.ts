// FPL API Integration Service
export class FPLApiService {
  private baseUrl = 'https://fantasy.premierleague.com/api'
  
  async getBootstrapData() {
    try {
      const response = await fetch(`${this.baseUrl}/bootstrap-static/`)
      if (!response.ok) throw new Error('Failed to fetch bootstrap data')
      return await response.json()
    } catch (error) {
      console.error('Error fetching bootstrap data:', error)
      return null
    }
  }
  
  async getPlayerData(playerId: number) {
    try {
      const response = await fetch(`${this.baseUrl}/element-summary/${playerId}/`)
      if (!response.ok) throw new Error('Failed to fetch player data')
      return await response.json()
    } catch (error) {
      console.error('Error fetching player data:', error)
      return null
    }
  }
  
  async getFixtures() {
    try {
      const response = await fetch(`${this.baseUrl}/fixtures/`)
      if (!response.ok) throw new Error('Failed to fetch fixtures')
      return await response.json()
    } catch (error) {
      console.error('Error fetching fixtures:', error)
      return null
    }
  }
  
  async getLiveData() {
    try {
      const response = await fetch(`${this.baseUrl}/event/live/`)
      if (!response.ok) throw new Error('Failed to fetch live data')
      return await response.json()
    } catch (error) {
      console.error('Error fetching live data:', error)
      return null
    }
  }
}

export const fplApi = new FPLApiService()
