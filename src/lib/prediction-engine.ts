import { Player, Prediction } from '@/types'

export class PredictionEngine {
  // Calculate expected points based on multiple factors
  calculateExpectedPoints(player: Player, gameweek: number): Prediction {
    const basePoints = this.calculateBasePoints(player)
    const fixtureFactor = this.calculateFixtureFactor(player, gameweek)
    const formFactor = this.calculateFormFactor(player)
    const xGFactor = this.calculateXGFactor(player)
    const minutesFactor = this.calculateMinutesFactor(player)
    
    const expectedPoints = basePoints * fixtureFactor * formFactor * xGFactor * minutesFactor
    const confidence = this.calculateConfidence(player, gameweek)
    
    return {
      playerId: player.id,
      gameweek,
      expectedPoints: Math.round(expectedPoints * 10) / 10,
      confidence,
      factors: {
        fixture: fixtureFactor,
        form: formFactor,
        xG: xGFactor,
        xA: xGFactor, // Using same factor for xA
        minutes: minutesFactor
      }
    }
  }
  
  private calculateBasePoints(player: Player): number {
    // Base points calculation based on position and historical performance
    const positionMultipliers = {
      'GK': 4.5,
      'DEF': 4.0,
      'MID': 5.5,
      'FWD': 6.0
    }
    
    return positionMultipliers[player.position] || 4.0
  }
  
  private calculateFixtureFactor(player: Player, gameweek: number): number {
    // Mock fixture difficulty calculation
    const teamStrength = player.team.strengthOverall
    const opponentStrength = 3 // Mock opponent strength
    
    // Higher factor for easier fixtures
    return 1 + (opponentStrength - teamStrength) * 0.1
  }
  
  private calculateFormFactor(player: Player): number {
    if (!player.form) return 1.0
    
    // Form factor based on recent performance
    if (player.form >= 7) return 1.2
    if (player.form >= 5) return 1.0
    if (player.form >= 3) return 0.8
    return 0.6
  }
  
  private calculateXGFactor(player: Player): number {
    if (!player.stats) return 1.0
    
    const xG = player.stats.expectedGoals || 0
    const xA = player.stats.expectedAssists || 0
    
    // Higher xG/xA means more likely to score points
    return 1 + (xG + xA) * 0.1
  }
  
  private calculateMinutesFactor(player: Player): number {
    // Assume players play 90 minutes unless injured
    return 1.0
  }
  
  private calculateConfidence(player: Player, gameweek: number): number {
    let confidence = 0.5 // Base confidence
    
    // Higher confidence for consistent performers
    if (player.form && player.form >= 6) confidence += 0.2
    if (player.selectedBy && player.selectedBy >= 0.3) confidence += 0.1
    if (player.stats && player.stats.ict_index >= 7) confidence += 0.1
    
    return Math.min(confidence, 0.95)
  }
  
  // Calculate team strength based on recent performance
  calculateTeamStrength(teamId: number, recentGames: number = 5): number {
    // Mock team strength calculation
    return Math.random() * 2 + 3 // Random between 3-5
  }
  
  // Predict price changes based on transfer activity
  predictPriceChange(player: Player, transferActivity: number): number {
    const baseChange = transferActivity * 0.01
    const formMultiplier = player.form ? player.form / 10 : 1
    const ownershipMultiplier = player.selectedBy ? 1 - player.selectedBy : 1
    
    return baseChange * formMultiplier * ownershipMultiplier
  }
}

export const predictionEngine = new PredictionEngine()
