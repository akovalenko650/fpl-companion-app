const express = require('express');
const router = express.Router();

// Mock team data - will be replaced with database queries
const mockTeams = [
  {
    id: 1,
    name: 'Liverpool',
    shortName: 'LIV',
    strength: 4,
    strengthAttack: 4,
    strengthDefence: 3,
    strengthOverall: 4,
    fixtures: [
      { gameweek: 15, opponent: 'Arsenal', difficulty: 4, home: true },
      { gameweek: 16, opponent: 'Brighton', difficulty: 2, home: false }
    ]
  },
  {
    id: 2,
    name: 'Man City',
    shortName: 'MCI',
    strength: 5,
    strengthAttack: 5,
    strengthDefence: 4,
    strengthOverall: 5,
    fixtures: [
      { gameweek: 15, opponent: 'Everton', difficulty: 2, home: true },
      { gameweek: 16, opponent: 'Chelsea', difficulty: 4, home: false }
    ]
  }
];

// GET /api/teams - Get all teams
router.get('/', (req, res) => {
  const { sortBy } = req.query;
  
  let teams = [...mockTeams];
  
  if (sortBy) {
    teams.sort((a, b) => b[sortBy] - a[sortBy]);
  }
  
  res.json({
    teams,
    total: teams.length
  });
});

// GET /api/teams/:id - Get specific team
router.get('/:id', (req, res) => {
  const team = mockTeams.find(t => t.id === parseInt(req.params.id));
  
  if (!team) {
    return res.status(404).json({ error: 'Team not found' });
  }
  
  res.json(team);
});

// GET /api/teams/:id/fixtures - Get team fixtures
router.get('/:id/fixtures', (req, res) => {
  const { gameweek, difficulty } = req.query;
  
  const team = mockTeams.find(t => t.id === parseInt(req.params.id));
  
  if (!team) {
    return res.status(404).json({ error: 'Team not found' });
  }
  
  let fixtures = team.fixtures || [];
  
  if (gameweek) {
    fixtures = fixtures.filter(f => f.gameweek === parseInt(gameweek));
  }
  
  if (difficulty) {
    fixtures = fixtures.filter(f => f.difficulty === parseInt(difficulty));
  }
  
  res.json({
    team: team.name,
    fixtures,
    total: fixtures.length
  });
});

// GET /api/teams/:id/strength - Get team strength analysis
router.get('/:id/strength', (req, res) => {
  const team = mockTeams.find(t => t.id === parseInt(req.params.id));
  
  if (!team) {
    return res.status(404).json({ error: 'Team not found' });
  }
  
  const strengthAnalysis = {
    team: team.name,
    overall: team.strengthOverall,
    attack: team.strengthAttack,
    defence: team.strengthDefence,
    analysis: {
      attack: team.strengthAttack >= 4 ? 'Strong' : team.strengthAttack >= 3 ? 'Average' : 'Weak',
      defence: team.strengthDefence >= 4 ? 'Strong' : team.strengthDefence >= 3 ? 'Average' : 'Weak',
      overall: team.strengthOverall >= 4 ? 'Top 6' : team.strengthOverall >= 3 ? 'Mid-table' : 'Relegation battle'
    },
    recommendations: [
      'Good for attacking players',
      'Consider defensive options',
      'Monitor fixture difficulty'
    ]
  };
  
  res.json(strengthAnalysis);
});

module.exports = router;
