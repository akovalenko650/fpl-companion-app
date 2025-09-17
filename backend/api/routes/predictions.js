const express = require('express');
const router = express.Router();
const predictionEngine = require('../../services/prediction-engine');
const { query } = require('../../services/database');
const logger = require('../../services/logger');

// Get predictions for current gameweek
router.get('/', async (req, res) => {
  try {
    const { gameweek, limit = 50, position, minPrice, maxPrice } = req.query;
    
    let whereClause = 'WHERE 1=1';
    const params = [];
    let paramCount = 0;

    if (gameweek) {
      paramCount++;
      whereClause += ` AND pr.gameweek_id = $${paramCount}`;
      params.push(gameweek);
    }

    if (position) {
      paramCount++;
      whereClause += ` AND p.position = $${paramCount}`;
      params.push(position);
    }

    if (minPrice) {
      paramCount++;
      whereClause += ` AND p.price >= $${paramCount}`;
      params.push(minPrice);
    }

    if (maxPrice) {
      paramCount++;
      whereClause += ` AND p.price <= $${paramCount}`;
      params.push(maxPrice);
    }

    const result = await query(`
      SELECT 
        p.id, p.name, p.position, p.price, p.form, p.selected_by,
        t.name as team_name, t.short_name as team_short,
        pr.expected_points, pr.confidence, pr.factors, pr.model_version
      FROM predictions pr
      JOIN players p ON pr.player_id = p.id
      JOIN teams t ON p.team_id = t.id
      ${whereClause}
      ORDER BY pr.expected_points DESC
      LIMIT $${paramCount + 1}
    `, [...params, parseInt(limit)]);

    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });

  } catch (error) {
    logger.error('Error fetching predictions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch predictions'
    });
  }
});

// Get top predictions for a gameweek
router.get('/top', async (req, res) => {
  try {
    const { gameweek, limit = 20 } = req.query;
    
    const result = await query(`
      SELECT 
        p.id, p.name, p.position, p.price, p.form, p.selected_by,
        t.name as team_name, t.short_name as team_short,
        pr.expected_points, pr.confidence, pr.factors
      FROM predictions pr
      JOIN players p ON pr.player_id = p.id
      JOIN teams t ON p.team_id = t.id
      WHERE pr.gameweek_id = $1
      ORDER BY pr.expected_points DESC
      LIMIT $2
    `, [gameweek || 1, parseInt(limit)]);

    res.json({
      success: true,
      data: result.rows
    });

  } catch (error) {
    logger.error('Error fetching top predictions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch top predictions'
    });
  }
});

// Get predictions for a specific player
router.get('/player/:playerId', async (req, res) => {
  try {
    const { playerId } = req.params;
    const { gameweeks = 5 } = req.query;

    const result = await query(`
      SELECT 
        pr.gameweek_id, pr.expected_points, pr.confidence, pr.factors,
        gw.number as gameweek_number, gw.name as gameweek_name
      FROM predictions pr
      JOIN gameweeks gw ON pr.gameweek_id = gw.id
      WHERE pr.player_id = $1
      ORDER BY gw.number DESC
      LIMIT $2
    `, [playerId, parseInt(gameweeks)]);

    res.json({
      success: true,
      data: result.rows
    });

  } catch (error) {
    logger.error('Error fetching player predictions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch player predictions'
    });
  }
});

// Generate new predictions for a gameweek
router.post('/generate', async (req, res) => {
  try {
    const { gameweek } = req.body;

    if (!gameweek) {
      return res.status(400).json({
        success: false,
        error: 'Gameweek is required'
      });
    }

    logger.info(`Generating predictions for gameweek ${gameweek}`);
    const predictions = await predictionEngine.generateGameweekPredictions(gameweek);

    res.json({
      success: true,
      message: `Generated ${predictions.length} predictions for gameweek ${gameweek}`,
      data: predictions
    });

  } catch (error) {
    logger.error('Error generating predictions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate predictions'
    });
  }
});

// Simulate team points
router.post('/simulate', async (req, res) => {
  try {
    const { team, gameweek, captainId, viceCaptainId } = req.body;

    if (!team || !Array.isArray(team)) {
      return res.status(400).json({
        success: false,
        error: 'Team array is required'
      });
    }

    let totalPoints = 0;
    let captainPoints = 0;
    let viceCaptainPoints = 0;
    const playerPredictions = [];

    for (const playerId of team) {
      const result = await query(`
        SELECT pr.expected_points, pr.confidence
        FROM predictions pr
        WHERE pr.player_id = $1 AND pr.gameweek_id = $2
      `, [playerId, gameweek || 1]);

      if (result.rows.length > 0) {
        const prediction = result.rows[0];
        const points = prediction.expected_points;
        
        playerPredictions.push({
          playerId,
          expectedPoints: points,
          confidence: prediction.confidence
        });

        totalPoints += points;

        if (playerId === captainId) {
          captainPoints = points * 2; // Captain gets double points
        } else if (playerId === viceCaptainId) {
          viceCaptainPoints = points * 2; // Vice captain gets double if captain doesn't play
        }
      }
    }

    // Apply captain bonus
    totalPoints += captainPoints;

    res.json({
      success: true,
      data: {
        totalExpectedPoints: Math.round(totalPoints * 100) / 100,
        captainPoints,
        viceCaptainPoints,
        playerPredictions,
        teamSize: team.length
      }
    });

  } catch (error) {
    logger.error('Error simulating team points:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to simulate team points'
    });
  }
});

module.exports = router;

