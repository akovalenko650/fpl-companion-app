const express = require('express');
const router = express.Router();

// Mock transfer recommendations - will be replaced with optimization algorithms
const mockRecommendations = [
  {
    playerOut: {
      id: 1,
      name: 'Player A',
      position: 'MID',
      team: 'Team A',
      price: 80,
      expectedPoints: 5.2
    },
    playerIn: {
      id: 2,
      name: 'Player B',
      position: 'MID',
      team: 'Team B',
      price: 85,
      expectedPoints: 6.8
    },
    expectedPointsGain: 1.6,
    cost: 5,
    reason: 'Better fixture run and form'
  },
  {
    playerOut: {
      id: 3,
      name: 'Player C',
      position: 'DEF',
      team: 'Team C',
      price: 60,
      expectedPoints: 4.1
    },
    playerIn: {
      id: 4,
      name: 'Player D',
      position: 'DEF',
      team: 'Team D',
      price: 65,
      expectedPoints: 5.5
    },
    expectedPointsGain: 1.4,
    cost: 5,
    reason: 'Clean sheet potential and attacking returns'
  }
];

// GET /api/transfers/recommendations - Get transfer recommendations
router.get('/recommendations', (req, res) => {
  const { budget, position, maxCost } = req.query;
  
  let recommendations = [...mockRecommendations];
  
  if (position) {
    recommendations = recommendations.filter(r => r.playerIn.position === position);
  }
  
  if (maxCost) {
    recommendations = recommendations.filter(r => r.cost <= parseInt(maxCost));
  }
  
  // Sort by expected points gain
  recommendations.sort((a, b) => b.expectedPointsGain - a.expectedPointsGain);
  
  res.json({
    recommendations,
    total: recommendations.length
  });
});

// POST /api/transfers/optimize - Optimize transfers for specific team
router.post('/optimize', (req, res) => {
  const { currentTeam, budget, transfers } = req.body;
  
  if (!currentTeam || !Array.isArray(currentTeam)) {
    return res.status(400).json({ error: 'Current team array is required' });
  }
  
  // Mock optimization - would use actual optimization algorithms
  const optimization = {
    recommendedTransfers: mockRecommendations.slice(0, 3),
    expectedPointsGain: 4.2,
    totalCost: 15,
    remainingBudget: (budget || 100) - 15,
    reasoning: [
      'Improve midfield depth',
      'Better fixture run',
      'Form and xG analysis'
    ]
  };
  
  res.json(optimization);
});

// GET /api/transfers/price-changes - Get predicted price changes
router.get('/price-changes', (req, res) => {
  const priceChanges = [
    {
      playerId: 1,
      name: 'Player A',
      currentPrice: 80,
      predictedChange: 0.1,
      confidence: 0.75,
      reason: 'High transfer activity'
    },
    {
      playerId: 2,
      name: 'Player B',
      currentPrice: 85,
      predictedChange: -0.1,
      confidence: 0.65,
      reason: 'Low form and ownership'
    }
  ];
  
  res.json({
    priceChanges,
    total: priceChanges.length
  });
});

module.exports = router;
