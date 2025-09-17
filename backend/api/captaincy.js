const express = require('express');
const router = express.Router();

// Mock captaincy recommendations - will be replaced with optimization algorithms
const mockCaptaincy = [
  {
    player: {
      id: 1,
      name: 'Mohamed Salah',
      position: 'MID',
      team: 'Liverpool',
      price: 130,
      expectedPoints: 8.4
    },
    expectedPoints: 16.8, // Double points for captain
    confidence: 0.85,
    reasoning: [
      'Excellent fixture against weak defense',
      'In great form with 3 goals in last 2 games',
      'High xG and xA metrics',
      'Penalty taker and set piece involvement'
    ]
  },
  {
    player: {
      id: 2,
      name: 'Erling Haaland',
      position: 'FWD',
      team: 'Man City',
      price: 140,
      expectedPoints: 7.8
    },
    expectedPoints: 15.6,
    confidence: 0.92,
    reasoning: [
      'Consistent performer with high ownership',
      'Easy fixture at home',
      'Best xG in the league',
      'Low risk, high reward option'
    ]
  }
];

// GET /api/captaincy/recommendations - Get captaincy recommendations
router.get('/recommendations', (req, res) => {
  const { gameweek, limit = 5 } = req.query;
  
  let recommendations = [...mockCaptaincy];
  
  if (gameweek) {
    // Filter by gameweek (would need to check fixtures)
    recommendations = recommendations.filter(r => r.gameweek === parseInt(gameweek));
  }
  
  // Sort by expected points
  recommendations.sort((a, b) => b.expectedPoints - a.expectedPoints);
  
  res.json({
    recommendations: recommendations.slice(0, parseInt(limit)),
    gameweek: parseInt(gameweek) || 15,
    total: recommendations.length
  });
});

// GET /api/captaincy/analysis - Get captaincy analysis
router.get('/analysis', (req, res) => {
  const analysis = {
    topChoice: mockCaptaincy[0],
    alternatives: mockCaptaincy.slice(1, 3),
    riskAssessment: {
      safe: mockCaptaincy[1], // Haaland
      differential: mockCaptaincy[0], // Salah
      highRisk: {
        player: {
          id: 3,
          name: 'Differential Player',
          position: 'MID',
          team: 'Team C',
          price: 70,
          expectedPoints: 6.2
        },
        expectedPoints: 12.4,
        confidence: 0.65,
        reasoning: ['High upside but inconsistent form']
      }
    },
    communityPicks: {
      mostPopular: mockCaptaincy[1],
      ownership: 0.78,
      pollResults: [
        { player: 'Erling Haaland', percentage: 45 },
        { player: 'Mohamed Salah', percentage: 30 },
        { player: 'Other', percentage: 25 }
      ]
    }
  };
  
  res.json(analysis);
});

// POST /api/captaincy/compare - Compare captaincy options
router.post('/compare', (req, res) => {
  const { players } = req.body;
  
  if (!players || !Array.isArray(players) || players.length < 2) {
    return res.status(400).json({ error: 'At least 2 players required for comparison' });
  }
  
  const comparison = players.map(playerId => {
    const captain = mockCaptaincy.find(c => c.player.id === playerId);
    return captain || {
      player: { id: playerId, name: 'Unknown Player' },
      expectedPoints: 0,
      confidence: 0,
      reasoning: ['No data available']
    };
  });
  
  // Sort by expected points
  comparison.sort((a, b) => b.expectedPoints - a.expectedPoints);
  
  res.json({
    comparison,
    recommendation: comparison[0],
    total: comparison.length
  });
});

module.exports = router;
