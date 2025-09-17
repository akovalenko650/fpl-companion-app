const express = require('express');
const router = express.Router();

// Mock prediction data - will be replaced with ML models
const mockPredictions = [
  {
    playerId: 1,
    name: 'Mohamed Salah',
    gameweek: 15,
    expectedPoints: 8.4,
    confidence: 0.85,
    factors: {
      fixture: 0.8,
      form: 0.9,
      xG: 0.7,
      xA: 0.6,
      minutes: 0.95
    }
  },
  {
    playerId: 2,
    name: 'Erling Haaland',
    gameweek: 15,
    expectedPoints: 7.8,
    confidence: 0.92,
    factors: {
      fixture: 0.9,
      form: 0.95,
      xG: 0.85,
      xA: 0.3,
      minutes: 0.98
    }
  }
];

// GET /api/predictions - Get predictions for current gameweek
router.get('/', (req, res) => {
  const { gameweek, position, limit } = req.query;
  
  let predictions = [...mockPredictions];
  
  if (gameweek) {
    predictions = predictions.filter(p => p.gameweek === parseInt(gameweek));
  }
  
  if (position) {
    // Filter by position (would need to join with player data)
    predictions = predictions.filter(p => p.position === position);
  }
  
  if (limit) {
    predictions = predictions.slice(0, parseInt(limit));
  }
  
  // Sort by expected points
  predictions.sort((a, b) => b.expectedPoints - a.expectedPoints);
  
  res.json({
    predictions,
    gameweek: parseInt(gameweek) || 15,
    total: predictions.length
  });
});

// GET /api/predictions/top - Get top predictions
router.get('/top', (req, res) => {
  const { limit = 10 } = req.query;
  
  const topPredictions = mockPredictions
    .sort((a, b) => b.expectedPoints - a.expectedPoints)
    .slice(0, parseInt(limit));
  
  res.json({
    predictions: topPredictions,
    total: topPredictions.length
  });
});

// POST /api/predictions/simulate - Simulate team points
router.post('/simulate', (req, res) => {
  const { players } = req.body;
  
  if (!players || !Array.isArray(players)) {
    return res.status(400).json({ error: 'Players array is required' });
  }
  
  // Mock simulation - would use actual prediction models
  const simulation = {
    totalExpectedPoints: 0,
    playerProjections: [],
    confidence: 0.85
  };
  
  players.forEach(playerId => {
    const prediction = mockPredictions.find(p => p.playerId === playerId);
    if (prediction) {
      simulation.totalExpectedPoints += prediction.expectedPoints;
      simulation.playerProjections.push(prediction);
    }
  });
  
  res.json(simulation);
});

module.exports = router;
