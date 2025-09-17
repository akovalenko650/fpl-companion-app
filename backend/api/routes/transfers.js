const express = require('express');
const router = express.Router();
const { query } = require('../../services/database');
const logger = require('../../services/logger');

// Get transfer recommendations
router.get('/recommendations', async (req, res) => {
  try {
    const { gameweek, budget, position, limit = 20 } = req.query;
    
    let whereClause = 'WHERE 1=1';
    const params = [];
    let paramCount = 0;

    if (gameweek) {
      paramCount++;
      whereClause += ` AND tr.gameweek_id = $${paramCount}`;
      params.push(gameweek);
    }

    if (budget) {
      paramCount++;
      whereClause += ` AND ABS(tr.cost) <= $${paramCount}`;
      params.push(budget);
    }

    if (position) {
      paramCount++;
      whereClause += ` AND pout.position = $${paramCount}`;
      params.push(position);
    }

    const result = await query(`
      SELECT 
        tr.id,
        tr.expected_points_gain,
        tr.cost,
        tr.reason,
        tr.confidence,
        pout.id as player_out_id,
        pout.name as player_out_name,
        pout.position as player_out_position,
        pout.price as player_out_price,
        tout.name as player_out_team,
        pin.id as player_in_id,
        pin.name as player_in_name,
        pin.position as player_in_position,
        pin.price as player_in_price,
        tin.name as player_in_team,
        pout_pred.expected_points as player_out_expected,
        pin_pred.expected_points as player_in_expected
      FROM transfer_recommendations tr
      JOIN players pout ON tr.player_out_id = pout.id
      JOIN players pin ON tr.player_in_id = pin.id
      JOIN teams tout ON pout.team_id = tout.id
      JOIN teams tin ON pin.team_id = tin.id
      LEFT JOIN predictions pout_pred ON pout.id = pout_pred.player_id AND pout_pred.gameweek_id = tr.gameweek_id
      LEFT JOIN predictions pin_pred ON pin.id = pin_pred.player_id AND pin_pred.gameweek_id = tr.gameweek_id
      ${whereClause}
      ORDER BY tr.expected_points_gain DESC
      LIMIT $${paramCount + 1}
    `, [...params, parseInt(limit)]);

    const recommendations = result.rows.map(row => ({
      id: row.id,
      playerOut: {
        id: row.player_out_id,
        name: row.player_out_name,
        position: row.player_out_position,
        price: parseFloat(row.player_out_price),
        team_name: row.player_out_team,
        expected_points: row.player_out_expected || 0
      },
      playerIn: {
        id: row.player_in_id,
        name: row.player_in_name,
        position: row.player_in_position,
        price: parseFloat(row.player_in_price),
        team_name: row.player_in_team,
        expected_points: row.player_in_expected || 0
      },
      expectedPointsGain: parseFloat(row.expected_points_gain),
      cost: parseFloat(row.cost),
      reason: row.reason,
      confidence: parseFloat(row.confidence)
    }));

    res.json({
      success: true,
      data: recommendations,
      count: recommendations.length
    });

  } catch (error) {
    logger.error('Error fetching transfer recommendations:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch transfer recommendations'
    });
  }
});

// Optimize transfers for a team
router.post('/optimize', async (req, res) => {
  try {
    const { team, budget, gameweek, maxTransfers = 2 } = req.body;

    if (!team || !Array.isArray(team)) {
      return res.status(400).json({
        success: false,
        error: 'Team array is required'
      });
    }

    // Get current team value
    const teamValueResult = await query(`
      SELECT SUM(price) as total_value
      FROM players
      WHERE id = ANY($1)
    `, [team]);

    const currentValue = teamValueResult.rows[0].total_value || 0;
    const availableBudget = budget - currentValue;

    // Find potential transfers
    const transfersResult = await query(`
      SELECT 
        tr.id,
        tr.expected_points_gain,
        tr.cost,
        tr.reason,
        tr.confidence,
        pout.id as player_out_id,
        pout.name as player_out_name,
        pout.position as player_out_position,
        pout.price as player_out_price,
        tout.name as player_out_team,
        pin.id as player_in_id,
        pin.name as player_in_name,
        pin.position as player_in_position,
        pin.price as player_in_price,
        tin.name as player_in_team
      FROM transfer_recommendations tr
      JOIN players pout ON tr.player_out_id = pout.id
      JOIN players pin ON tr.player_in_id = pin.id
      JOIN teams tout ON pout.team_id = tout.id
      JOIN teams tin ON pin.team_id = tin.id
      WHERE pout.id = ANY($1)
      AND tr.gameweek_id = $2
      AND ABS(tr.cost) <= $3
      ORDER BY tr.expected_points_gain DESC
      LIMIT $4
    `, [team, gameweek || 1, availableBudget, maxTransfers]);

    const optimizedTransfers = transfersResult.rows.map(row => ({
      id: row.id,
      playerOut: {
        id: row.player_out_id,
        name: row.player_out_name,
        position: row.player_out_position,
        price: parseFloat(row.player_out_price),
        team_name: row.player_out_team
      },
      playerIn: {
        id: row.player_in_id,
        name: row.player_in_name,
        position: row.player_in_position,
        price: parseFloat(row.player_in_price),
        team_name: row.player_in_team
      },
      expectedPointsGain: parseFloat(row.expected_points_gain),
      cost: parseFloat(row.cost),
      reason: row.reason,
      confidence: parseFloat(row.confidence)
    }));

    res.json({
      success: true,
      data: {
        currentValue: parseFloat(currentValue),
        availableBudget: parseFloat(availableBudget),
        recommendedTransfers: optimizedTransfers,
        totalExpectedGain: optimizedTransfers.reduce((sum, t) => sum + t.expectedPointsGain, 0)
      }
    });

  } catch (error) {
    logger.error('Error optimizing transfers:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to optimize transfers'
    });
  }
});

// Get price change predictions
router.get('/price-changes', async (req, res) => {
  try {
    const { limit = 20, direction = 'all' } = req.query;

    let whereClause = 'WHERE 1=1';
    const params = [];
    let paramCount = 0;

    if (direction === 'up') {
      whereClause += ` AND pc.predicted_change > 0`;
    } else if (direction === 'down') {
      whereClause += ` AND pc.predicted_change < 0`;
    }

    const result = await query(`
      SELECT 
        pc.id,
        pc.current_price,
        pc.predicted_change,
        pc.confidence,
        pc.reason,
        p.id as player_id,
        p.name as player_name,
        p.position,
        t.name as team_name
      FROM price_changes pc
      JOIN players p ON pc.player_id = p.id
      JOIN teams t ON p.team_id = t.id
      ${whereClause}
      ORDER BY ABS(pc.predicted_change) DESC
      LIMIT $${paramCount + 1}
    `, [...params, parseInt(limit)]);

    const priceChanges = result.rows.map(row => ({
      id: row.id,
      playerId: row.player_id,
      name: row.player_name,
      position: row.position,
      team_name: row.team_name,
      currentPrice: parseFloat(row.current_price),
      predictedChange: parseFloat(row.predicted_change),
      confidence: parseFloat(row.confidence),
      reason: row.reason
    }));

    res.json({
      success: true,
      data: priceChanges,
      count: priceChanges.length
    });

  } catch (error) {
    logger.error('Error fetching price changes:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch price changes'
    });
  }
});

module.exports = router;

