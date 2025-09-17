const logger = require('./logger');
const { query } = require('./database');

class PredictionEngine {
  constructor() {
    this.modelVersion = 'v1.0';
    this.factors = {
      fixture: 0.3,
      form: 0.25,
      xG: 0.2,
      xA: 0.15,
      minutes: 0.1
    };
  }

  // Calculate expected points for a player in a specific gameweek
  async calculatePlayerPrediction(playerId, gameweekId) {
    try {
      // Get player data
      const playerData = await this.getPlayerData(playerId);
      if (!playerData) {
        throw new Error(`Player ${playerId} not found`);
      }

      // Get fixture data
      const fixtureData = await this.getFixtureData(playerId, gameweekId);
      
      // Get form data (last 5 games)
      const formData = await this.getFormData(playerId);
      
      // Calculate individual factors
      const fixtureFactor = this.calculateFixtureFactor(fixtureData, playerData);
      const formFactor = this.calculateFormFactor(formData);
      const xGFactor = this.calculateXGFactor(playerData);
      const xAFactor = this.calculateXAFactor(playerData);
      const minutesFactor = this.calculateMinutesFactor(playerData);

      // Calculate weighted expected points
      const expectedPoints = (
        fixtureFactor * this.factors.fixture +
        formFactor * this.factors.form +
        xGFactor * this.factors.xG +
        xAFactor * this.factors.xA +
        minutesFactor * this.factors.minutes
      );

      // Calculate confidence based on data quality
      const confidence = this.calculateConfidence(playerData, formData);

      // Prepare factors object
      const factors = {
        fixture: fixtureFactor,
        form: formFactor,
        xG: xGFactor,
        xA: xAFactor,
        minutes: minutesFactor
      };

      return {
        playerId,
        gameweekId,
        expectedPoints: Math.round(expectedPoints * 100) / 100,
        confidence: Math.round(confidence * 1000) / 1000,
        factors,
        modelVersion: this.modelVersion
      };

    } catch (error) {
      logger.error(`Error calculating prediction for player ${playerId}:`, error);
      throw error;
    }
  }

  // Get player data from database
  async getPlayerData(playerId) {
    const result = await query(`
      SELECT p.*, t.name as team_name, t.strength_overall, t.strength_attack, t.strength_defence
      FROM players p
      JOIN teams t ON p.team_id = t.id
      WHERE p.id = $1
    `, [playerId]);

    return result.rows[0] || null;
  }

  // Get fixture data for player's team
  async getFixtureData(playerId, gameweekId) {
    const result = await query(`
      SELECT f.*, 
             ht.name as home_team_name, ht.strength_overall as home_strength,
             at.name as away_team_name, at.strength_overall as away_strength
      FROM fixtures f
      JOIN gameweeks gw ON f.gameweek_id = gw.id
      JOIN players p ON p.id = $1
      JOIN teams t ON p.team_id = t.id
      JOIN teams ht ON f.home_team_id = ht.id
      JOIN teams at ON f.away_team_id = at.id
      WHERE gw.number = $2 
      AND (f.home_team_id = t.id OR f.away_team_id = t.id)
    `, [playerId, gameweekId]);

    return result.rows[0] || null;
  }

  // Get player's form data (last 5 games)
  async getFormData(playerId) {
    const result = await query(`
      SELECT pgs.*, f.was_home, f.team_h_score, f.team_a_score
      FROM player_gameweek_stats pgs
      JOIN fixtures f ON pgs.fixture_id = f.id
      WHERE pgs.player_id = $1
      ORDER BY pgs.gameweek_id DESC
      LIMIT 5
    `, [playerId]);

    return result.rows;
  }

  // Calculate fixture difficulty factor
  calculateFixtureFactor(fixtureData, playerData) {
    if (!fixtureData) return 3.0; // Default if no fixture

    const isHome = fixtureData.home_team_id === playerData.team_id;
    const opponentStrength = isHome ? fixtureData.away_strength : fixtureData.home_strength;
    const teamStrength = playerData.strength_overall;

    // Base points by position
    const basePoints = {
      'GK': 2.0,
      'DEF': 2.0,
      'MID': 2.5,
      'FWD': 2.5
    }[playerData.position] || 2.0;

    // Adjust for opponent strength
    const strengthDiff = teamStrength - opponentStrength;
    const difficultyMultiplier = 1 + (strengthDiff * 0.1);

    return basePoints * difficultyMultiplier;
  }

  // Calculate form factor based on recent performance
  calculateFormFactor(formData) {
    if (!formData || formData.length === 0) return 3.0;

    const recentPoints = formData.map(game => game.total_points || 0);
    const averagePoints = recentPoints.reduce((sum, points) => sum + points, 0) / recentPoints.length;
    
    // Weight recent games more heavily
    let weightedSum = 0;
    let weightSum = 0;
    
    recentPoints.forEach((points, index) => {
      const weight = 1 - (index * 0.1); // Decreasing weight
      weightedSum += points * weight;
      weightSum += weight;
    });

    return weightSum > 0 ? weightedSum / weightSum : averagePoints;
  }

  // Calculate xG factor
  calculateXGFactor(playerData) {
    const xG = playerData.expected_goals || 0;
    const minutes = playerData.minutes || 1;
    
    // Convert xG to expected points (goals = 4 points for most positions)
    const pointsPerGoal = playerData.position === 'GK' ? 6 : 4;
    return (xG / minutes) * 90 * pointsPerGoal; // Per 90 minutes
  }

  // Calculate xA factor
  calculateXAFactor(playerData) {
    const xA = playerData.expected_assists || 0;
    const minutes = playerData.minutes || 1;
    
    // Assists = 3 points
    const pointsPerAssist = 3;
    return (xA / minutes) * 90 * pointsPerAssist; // Per 90 minutes
  }

  // Calculate minutes factor
  calculateMinutesFactor(playerData) {
    const minutes = playerData.minutes || 0;
    const games = Math.max(1, minutes / 90); // Rough game count
    
    // Base points for playing
    const basePoints = {
      'GK': 2.0,
      'DEF': 2.0,
      'MID': 2.5,
      'FWD': 2.5
    }[playerData.position] || 2.0;

    // Adjust for playing time
    const minutesFactor = Math.min(1, minutes / (games * 90));
    return basePoints * minutesFactor;
  }

  // Calculate prediction confidence
  calculateConfidence(playerData, formData) {
    let confidence = 0.5; // Base confidence

    // Increase confidence with more data
    if (playerData.minutes > 450) confidence += 0.2; // 5+ games
    if (formData && formData.length >= 3) confidence += 0.1;
    
    // Decrease confidence for injury/rotation risk
    if (playerData.chance_of_playing_next_round < 75) confidence -= 0.2;
    if (playerData.selected_by < 5) confidence -= 0.1; // Low ownership = rotation risk

    return Math.max(0.1, Math.min(0.95, confidence));
  }

  // Generate predictions for all players for a gameweek
  async generateGameweekPredictions(gameweekId) {
    try {
      logger.info(`Generating predictions for gameweek ${gameweekId}`);

      // Get all active players
      const playersResult = await query(`
        SELECT id FROM players 
        WHERE status = 'available' AND minutes > 0
      `);

      const predictions = [];
      
      for (const player of playersResult.rows) {
        try {
          const prediction = await this.calculatePlayerPrediction(player.id, gameweekId);
          
          // Store prediction in database
          await query(`
            INSERT INTO predictions (player_id, gameweek_id, expected_points, confidence, factors, model_version)
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT (player_id, gameweek_id) 
            DO UPDATE SET 
              expected_points = EXCLUDED.expected_points,
              confidence = EXCLUDED.confidence,
              factors = EXCLUDED.factors,
              model_version = EXCLUDED.model_version,
              updated_at = CURRENT_TIMESTAMP
          `, [
            prediction.playerId,
            prediction.gameweekId,
            prediction.expectedPoints,
            prediction.confidence,
            JSON.stringify(prediction.factors),
            prediction.modelVersion
          ]);

          predictions.push(prediction);
        } catch (error) {
          logger.error(`Failed to generate prediction for player ${player.id}:`, error);
        }
      }

      logger.info(`Generated ${predictions.length} predictions for gameweek ${gameweekId}`);
      return predictions;

    } catch (error) {
      logger.error(`Error generating gameweek predictions:`, error);
      throw error;
    }
  }

  // Get top predictions for a gameweek
  async getTopPredictions(gameweekId, limit = 20) {
    const result = await query(`
      SELECT p.*, pr.expected_points, pr.confidence, pr.factors
      FROM predictions pr
      JOIN players p ON pr.player_id = p.id
      WHERE pr.gameweek_id = $1
      ORDER BY pr.expected_points DESC
      LIMIT $2
    `, [gameweekId, limit]);

    return result.rows;
  }
}

module.exports = new PredictionEngine();

