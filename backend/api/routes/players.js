const express = require('express');
const router = express.Router();
const { query } = require('../../services/database');
const logger = require('../../services/logger');

// Get all players with filters
router.get('/', async (req, res) => {
  try {
    const { 
      gameweek, 
      limit = 50, 
      position, 
      minPrice, 
      maxPrice, 
      minForm,
      teamId,
      sortBy = 'expected_points',
      sortOrder = 'DESC'
    } = req.query;
    
    let whereClause = 'WHERE 1=1';
    const params = [];
    let paramCount = 0;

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

    if (minForm) {
      paramCount++;
      whereClause += ` AND p.form >= $${paramCount}`;
      params.push(minForm);
    }

    if (teamId) {
      paramCount++;
      whereClause += ` AND p.team_id = $${paramCount}`;
      params.push(teamId);
    }

    // Add prediction data if gameweek is specified
    let selectClause = `
      p.id, p.name, p.position, p.price, p.form, p.selected_by, p.total_points,
      p.goals, p.assists, p.clean_sheets, p.bonus, p.ict_index,
      t.name as team_name, t.short_name as team_short
    `;

    let joinClause = 'FROM players p JOIN teams t ON p.team_id = t.id';

    if (gameweek) {
      selectClause += `, pr.expected_points, pr.confidence, pr.factors`;
      joinClause += ` LEFT JOIN predictions pr ON p.id = pr.player_id AND pr.gameweek_id = $${paramCount + 1}`;
      params.push(gameweek);
    }

    // Validate sort column
    const allowedSortColumns = ['name', 'price', 'form', 'total_points', 'expected_points', 'selected_by'];
    const sortColumn = allowedSortColumns.includes(sortBy) ? sortBy : 'expected_points';
    const orderDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const result = await query(`
      SELECT ${selectClause}
      ${joinClause}
      ${whereClause}
      ORDER BY ${sortColumn} ${orderDirection}
      LIMIT $${params.length + 1}
    `, [...params, parseInt(limit)]);

    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length,
      filters: {
        position,
        minPrice,
        maxPrice,
        minForm,
        teamId,
        gameweek
      }
    });

  } catch (error) {
    logger.error('Error fetching players:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch players'
    });
  }
});

// Get specific player
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { gameweeks = 5 } = req.query;

    // Get player details
    const playerResult = await query(`
      SELECT p.*, t.name as team_name, t.short_name as team_short
      FROM players p
      JOIN teams t ON p.team_id = t.id
      WHERE p.id = $1
    `, [id]);

    if (playerResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Player not found'
      });
    }

    const player = playerResult.rows[0];

    // Get recent predictions
    const predictionsResult = await query(`
      SELECT pr.*, gw.number as gameweek_number, gw.name as gameweek_name
      FROM predictions pr
      JOIN gameweeks gw ON pr.gameweek_id = gw.id
      WHERE pr.player_id = $1
      ORDER BY gw.number DESC
      LIMIT $2
    `, [id, parseInt(gameweeks)]);

    // Get recent performance
    const performanceResult = await query(`
      SELECT pgs.*, gw.number as gameweek_number
      FROM player_gameweek_stats pgs
      JOIN gameweeks gw ON pgs.gameweek_id = gw.id
      WHERE pgs.player_id = $1
      ORDER BY gw.number DESC
      LIMIT 5
    `, [id]);

    res.json({
      success: true,
      data: {
        player,
        predictions: predictionsResult.rows,
        performance: performanceResult.rows
      }
    });

  } catch (error) {
    logger.error('Error fetching player:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch player'
    });
  }
});

// Get player comparison
router.post('/compare', async (req, res) => {
  try {
    const { playerIds, gameweek } = req.body;

    if (!playerIds || !Array.isArray(playerIds) || playerIds.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'At least 2 player IDs required for comparison'
      });
    }

    const placeholders = playerIds.map((_, index) => `$${index + 1}`).join(',');
    let queryStr = `
      SELECT p.id, p.name, p.position, p.price, p.form, p.selected_by, p.total_points,
             t.name as team_name, t.short_name as team_short
    `;

    if (gameweek) {
      queryStr += `, pr.expected_points, pr.confidence, pr.factors`;
    }

    queryStr += `
      FROM players p
      JOIN teams t ON p.team_id = t.id
    `;

    if (gameweek) {
      queryStr += ` LEFT JOIN predictions pr ON p.id = pr.player_id AND pr.gameweek_id = $${playerIds.length + 1}`;
    }

    queryStr += ` WHERE p.id IN (${placeholders})`;

    const params = [...playerIds];
    if (gameweek) {
      params.push(gameweek);
    }

    const result = await query(queryStr, params);

    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });

  } catch (error) {
    logger.error('Error comparing players:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to compare players'
    });
  }
});

module.exports = router;

