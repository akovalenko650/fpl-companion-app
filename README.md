# FPL Companion - Analytics & Predictions

A comprehensive companion tool for Fantasy Premier League managers, providing advanced analytics, predictions, and decision support.

## 🚀 Features

### Core Analytics
- **Player Projections**: Expected points per gameweek with confidence intervals
- **Team Analysis**: Fixture difficulty, strength ratings, and form analysis
- **Advanced Metrics**: xG, xA, ICT index, and performance insights

### Manager Tools
- **What-If Simulator**: Test different team combinations and see projected points
- **Captain Optimizer**: AI-powered captaincy recommendations
- **Transfer Recommendations**: Smart transfer suggestions based on value and projections
- **Price Tracker**: Monitor and predict player price changes

### Visualizations
- Interactive charts and graphs
- Fixture difficulty heatmaps
- Player comparison tools
- Form and performance trends

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Radix UI** for components
- **Recharts** for data visualization

### Backend
- **Node.js** with Express
- **PostgreSQL** for data storage
- **Redis** for caching
- **FPL Official API** for live data

### Machine Learning
- **Python** with scikit-learn/PyTorch
- **Time-series models** for predictions
- **XGBoost** for player projections

## 📁 Project Structure

```
fpl-companion/
├── src/
│   ├── app/                 # Next.js app directory
│   ├── components/          # React components
│   │   ├── ui/             # Reusable UI components
│   │   ├── navbar.tsx      # Navigation
│   │   ├── hero.tsx        # Landing page hero
│   │   └── ...             # Feature components
│   ├── lib/                # Utility functions
│   └── types/              # TypeScript type definitions
├── backend/
│   ├── api/                # Express API routes
│   ├── models/             # Database models
│   ├── services/           # Business logic
│   ├── scripts/            # Database setup/migration
│   └── server.js           # Express server
└── docs/                   # Documentation
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 13+
- Redis 6+

### Installation

1. **Clone and install dependencies**
   ```bash
   git clone <repository-url>
   cd fpl-companion
   npm install
   cd backend && npm install
   ```

2. **Set up environment variables**
   ```bash
   cp backend/env.example backend/.env
   # Edit backend/.env with your database credentials
   ```

3. **Set up the database**
   ```bash
   npm run db:setup
   ```

4. **Start the development servers**
   ```bash
   # Terminal 1: Frontend
   npm run dev

   # Terminal 2: Backend
   npm run api
   ```

5. **Visit the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001

## 📊 API Endpoints

### Players
- `GET /api/players` - Get all players with filters
- `GET /api/players/:id` - Get specific player
- `GET /api/players/:id/predictions` - Get player predictions

### Predictions
- `GET /api/predictions` - Get current gameweek predictions
- `GET /api/predictions/top` - Get top predictions
- `POST /api/predictions/simulate` - Simulate team points

### Transfers
- `GET /api/transfers/recommendations` - Get transfer recommendations
- `POST /api/transfers/optimize` - Optimize transfers for team
- `GET /api/transfers/price-changes` - Get price change predictions

### Captaincy
- `GET /api/captaincy/recommendations` - Get captaincy recommendations
- `GET /api/captaincy/analysis` - Get captaincy analysis
- `POST /api/captaincy/compare` - Compare captaincy options

### Teams & Fixtures
- `GET /api/teams` - Get all teams
- `GET /api/teams/:id/fixtures` - Get team fixtures
- `GET /api/fixtures` - Get all fixtures
- `GET /api/fixtures/difficulty` - Get fixture difficulty analysis

## 🔧 Development

### Database Schema
The database includes tables for:
- `teams` - Team information and strength ratings
- `players` - Player details and current stats
- `player_stats` - Historical player performance by gameweek
- `fixtures` - Match fixtures and difficulty ratings
- `predictions` - ML model predictions
- `transfer_recommendations` - Transfer suggestions
- `captain_recommendations` - Captaincy recommendations

### Adding New Features
1. Create API endpoints in `backend/api/`
2. Add TypeScript types in `src/types/`
3. Build React components in `src/components/`
4. Update navigation in `src/components/navbar.tsx`

### Data Sources
- **FPL Official API**: Live player data, fixtures, and stats
- **Opta/Understat**: Advanced metrics (xG, xA, etc.)
- **Custom ML Models**: Predictions and recommendations

## 📈 Roadmap

### Phase 1 - Foundation ✅
- [x] Project setup and structure
- [x] Basic UI components
- [x] API endpoints
- [x] Database schema

### Phase 2 - Core Features 🚧
- [ ] FPL API integration
- [ ] Player projection models
- [ ] Dashboard implementation
- [ ] What-If simulator

### Phase 3 - Advanced Tools
- [ ] Captaincy optimizer
- [ ] Transfer recommendations
- [ ] Price change tracker
- [ ] Chip strategy planner

### Phase 4 - ML & Analytics
- [ ] Advanced prediction models
- [ ] Performance analytics
- [ ] Community insights
- [ ] Mobile optimization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- FPL Official API for providing data
- The FPL community for inspiration
- Open source libraries and tools used

---

**Built with ❤️ for FPL managers who want to win their mini-leagues!**
