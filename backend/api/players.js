const express = require('express');
const router = express.Router();

// Mock data - will be replaced with database queries
const mockPlayers = [
  {
    id: 1,
    name: 'Mohamed Salah',
    position: 'MID',
    team: { id: 1, name: 'Liverpool', shortName: 'LIV' },
    price: 130,
    totalPoints: 89,
    form: 7.2,
    selectedBy: 0.45,
    expectedPoints: 8.4,
    confidence: 0.85,
    stats: {
      goals: 8,
      assists: 4,
      cleanSheets: 0,
      bonus: 12,
      ict_index: 8.5,
      expectedGoals: 7.2,
      expectedAssists: 3.8
    }
  },
  {
    id: 2,
    name: 'Erling Haaland',
    position: 'FWD',
    team: { id: 2, name: 'Man City', shortName: 'MCI' },
    price: 140,
    totalPoints: 95,
    form: 8.1,
    selectedBy: 0.78,
    expectedPoints: 7.8,
    confidence: 0.92,
    stats: {
      goals: 12,
      assists: 2,
      cleanSheets: 0,
      bonus: 15,
      ict_index: 9.2,
      expectedGoals: 11.8,
      expectedAssists: 1.9
    }
  }
];

// GET /api/players - Get all players with optional filters
router.get('/', (req, res) => {
  const { position, team, minPrice, maxPrice, sortBy } = req.query;
  
  let filteredPlayers = [...mockPlayers];
  
  if (position) {
    filteredPlayers = filteredPlayers.filter(p => p.position === position);
  }
  
  if (team) {
    filteredPlayers = filteredPlayers.filter(p => p.team.id === parseInt(team));
  }
  
  if (minPrice) {
    filteredPlayers = filteredPlayers.filter(p => p.price >= parseInt(minPrice));
  }
  
  if (maxPrice) {
    filteredPlayers = filteredPlayers.filter(p => p.price <= parseInt(maxPrice));
  }
  
  if (sortBy) {
    filteredPlayers.sort((a, b) => b[sortBy] - a[sortBy]);
  }
  
  res.json({
    players: filteredPlayers,
    total: filteredPlayers.length
  });
});

// GET /api/players/:id - Get specific player
router.get('/:id', (req, res) => {
  const player = mockPlayers.find(p => p.id === parseInt(req.params.id));
  
  if (!player) {
    return res.status(404).json({ error: 'Player not found' });
  }
  
  res.json(player);
});

// GET /api/players/:id/predictions - Get player predictions
router.get('/:id/predictions', (req, res) => {
  const { gameweek } = req.query;
  
  // Mock prediction data
  const predictions = {
    playerId: parseInt(req.params.id),
    gameweek: parseInt(gameweek) || 15,
    expectedPoints: 8.4,
    confidence: 0.85,
    factors: {
      fixture: 0.8,
      form: 0.9,
      xG: 0.7,
      xA: 0.6,
      minutes: 0.95
    }
  };
  
  res.json(predictions);
});

module.exports = router;
