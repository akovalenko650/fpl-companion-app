const express = require('express');
const router = express.Router();

// Mock fixture data - will be replaced with database queries
const mockFixtures = [
  {
    id: 1,
    homeTeam: { id: 1, name: 'Liverpool', shortName: 'LIV' },
    awayTeam: { id: 2, name: 'Arsenal', shortName: 'ARS' },
    homeTeamScore: null,
    awayTeamScore: null,
    difficulty: 4,
    kickoffTime: '2024-01-15T15:00:00Z',
    finished: false,
    gameweek: 15
  },
  {
    id: 2,
    homeTeam: { id: 3, name: 'Man City', shortName: 'MCI' },
    awayTeam: { id: 4, name: 'Everton', shortName: 'EVE' },
    homeTeamScore: null,
    awayTeamScore: null,
    difficulty: 2,
    kickoffTime: '2024-01-15T17:30:00Z',
    finished: false,
    gameweek: 15
  }
];

// GET /api/fixtures - Get all fixtures
router.get('/', (req, res) => {
  const { gameweek, team, difficulty, finished } = req.query;
  
  let fixtures = [...mockFixtures];
  
  if (gameweek) {
    fixtures = fixtures.filter(f => f.gameweek === parseInt(gameweek));
  }
  
  if (team) {
    fixtures = fixtures.filter(f => 
      f.homeTeam.id === parseInt(team) || f.awayTeam.id === parseInt(team)
    );
  }
  
  if (difficulty) {
    fixtures = fixtures.filter(f => f.difficulty === parseInt(difficulty));
  }
  
  if (finished !== undefined) {
    fixtures = fixtures.filter(f => f.finished === (finished === 'true'));
  }
  
  res.json({
    fixtures,
    total: fixtures.length
  });
});

// GET /api/fixtures/:id - Get specific fixture
router.get('/:id', (req, res) => {
  const fixture = mockFixtures.find(f => f.id === parseInt(req.params.id));
  
  if (!fixture) {
    return res.status(404).json({ error: 'Fixture not found' });
  }
  
  res.json(fixture);
});

// GET /api/fixtures/difficulty - Get fixture difficulty analysis
router.get('/difficulty', (req, res) => {
  const { gameweek } = req.query;
  
  let fixtures = [...mockFixtures];
  
  if (gameweek) {
    fixtures = fixtures.filter(f => f.gameweek === parseInt(gameweek));
  }
  
  const difficultyAnalysis = {
    gameweek: parseInt(gameweek) || 15,
    easy: fixtures.filter(f => f.difficulty <= 2).length,
    medium: fixtures.filter(f => f.difficulty === 3).length,
    hard: fixtures.filter(f => f.difficulty >= 4).length,
    average: fixtures.reduce((sum, f) => sum + f.difficulty, 0) / fixtures.length,
    recommendations: [
      'Target easy fixtures for captaincy',
      'Avoid hard fixtures for transfers',
      'Consider form over fixture difficulty'
    ]
  };
  
  res.json(difficultyAnalysis);
});

module.exports = router;
