const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'fpl_companion',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

async function setupDatabase() {
  try {
    console.log('🔧 Setting up FPL Companion database...');

    // Create tables
    await pool.query(`
      CREATE TABLE IF NOT EXISTS teams (
        id SERIAL PRIMARY KEY,
        fpl_id INTEGER UNIQUE NOT NULL,
        name VARCHAR(100) NOT NULL,
        short_name VARCHAR(10) NOT NULL,
        strength_overall INTEGER DEFAULT 0,
        strength_attack INTEGER DEFAULT 0,
        strength_defence INTEGER DEFAULT 0,
        strength_home INTEGER DEFAULT 0,
        strength_away INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS players (
        id SERIAL PRIMARY KEY,
        fpl_id INTEGER UNIQUE NOT NULL,
        name VARCHAR(100) NOT NULL,
        first_name VARCHAR(50),
        last_name VARCHAR(50),
        position VARCHAR(3) NOT NULL CHECK (position IN ('GK', 'DEF', 'MID', 'FWD')),
        team_id INTEGER REFERENCES teams(id),
        price DECIMAL(4,1) NOT NULL,
        price_change DECIMAL(4,1) DEFAULT 0,
        selected_by DECIMAL(5,2) DEFAULT 0,
        form DECIMAL(4,2) DEFAULT 0,
        total_points INTEGER DEFAULT 0,
        points_per_game DECIMAL(4,2) DEFAULT 0,
        minutes INTEGER DEFAULT 0,
        goals INTEGER DEFAULT 0,
        assists INTEGER DEFAULT 0,
        clean_sheets INTEGER DEFAULT 0,
        goals_conceded INTEGER DEFAULT 0,
        own_goals INTEGER DEFAULT 0,
        penalties_saved INTEGER DEFAULT 0,
        penalties_missed INTEGER DEFAULT 0,
        yellow_cards INTEGER DEFAULT 0,
        red_cards INTEGER DEFAULT 0,
        saves INTEGER DEFAULT 0,
        bonus INTEGER DEFAULT 0,
        bps INTEGER DEFAULT 0,
        influence DECIMAL(6,2) DEFAULT 0,
        creativity DECIMAL(6,2) DEFAULT 0,
        threat DECIMAL(6,2) DEFAULT 0,
        ict_index DECIMAL(6,2) DEFAULT 0,
        expected_goals DECIMAL(6,3) DEFAULT 0,
        expected_assists DECIMAL(6,3) DEFAULT 0,
        expected_goal_involvements DECIMAL(6,3) DEFAULT 0,
        expected_goals_conceded DECIMAL(6,3) DEFAULT 0,
        news TEXT,
        news_added TIMESTAMP,
        chance_of_playing_next_round INTEGER,
        chance_of_playing_this_round INTEGER,
        status VARCHAR(20) DEFAULT 'available',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS gameweeks (
        id SERIAL PRIMARY KEY,
        number INTEGER UNIQUE NOT NULL,
        name VARCHAR(50) NOT NULL,
        deadline_time TIMESTAMP NOT NULL,
        finished BOOLEAN DEFAULT FALSE,
        data_checked BOOLEAN DEFAULT FALSE,
        highest_score INTEGER DEFAULT 0,
        is_previous BOOLEAN DEFAULT FALSE,
        is_current BOOLEAN DEFAULT FALSE,
        is_next BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS fixtures (
        id SERIAL PRIMARY KEY,
        fpl_id INTEGER UNIQUE NOT NULL,
        gameweek_id INTEGER REFERENCES gameweeks(id),
        home_team_id INTEGER REFERENCES teams(id),
        away_team_id INTEGER REFERENCES teams(id),
        home_team_score INTEGER,
        away_team_score INTEGER,
        difficulty_home INTEGER DEFAULT 0,
        difficulty_away INTEGER DEFAULT 0,
        kickoff_time TIMESTAMP NOT NULL,
        finished BOOLEAN DEFAULT FALSE,
        minutes INTEGER DEFAULT 0,
        provisional_start_time BOOLEAN DEFAULT FALSE,
        started BOOLEAN DEFAULT FALSE,
        team_h_difficulty INTEGER DEFAULT 0,
        team_a_difficulty INTEGER DEFAULT 0,
        team_h_score INTEGER,
        team_a_score INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS player_gameweek_stats (
        id SERIAL PRIMARY KEY,
        player_id INTEGER REFERENCES players(id),
        gameweek_id INTEGER REFERENCES gameweeks(id),
        fixture_id INTEGER REFERENCES fixtures(id),
        was_home BOOLEAN,
        team_h_score INTEGER,
        team_a_score INTEGER,
        round INTEGER,
        minutes INTEGER DEFAULT 0,
        goals_scored INTEGER DEFAULT 0,
        assists INTEGER DEFAULT 0,
        clean_sheets INTEGER DEFAULT 0,
        goals_conceded INTEGER DEFAULT 0,
        own_goals INTEGER DEFAULT 0,
        penalties_saved INTEGER DEFAULT 0,
        penalties_missed INTEGER DEFAULT 0,
        yellow_cards INTEGER DEFAULT 0,
        red_cards INTEGER DEFAULT 0,
        saves INTEGER DEFAULT 0,
        bonus INTEGER DEFAULT 0,
        bps INTEGER DEFAULT 0,
        influence DECIMAL(6,2) DEFAULT 0,
        creativity DECIMAL(6,2) DEFAULT 0,
        threat DECIMAL(6,2) DEFAULT 0,
        ict_index DECIMAL(6,2) DEFAULT 0,
        expected_goals DECIMAL(6,3) DEFAULT 0,
        expected_assists DECIMAL(6,3) DEFAULT 0,
        expected_goal_involvements DECIMAL(6,3) DEFAULT 0,
        expected_goals_conceded DECIMAL(6,3) DEFAULT 0,
        total_points INTEGER DEFAULT 0,
        value DECIMAL(6,2) DEFAULT 0,
        selected INTEGER DEFAULT 0,
        transfers_balance INTEGER DEFAULT 0,
        transfers_in INTEGER DEFAULT 0,
        transfers_out INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(player_id, gameweek_id)
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS predictions (
        id SERIAL PRIMARY KEY,
        player_id INTEGER REFERENCES players(id),
        gameweek_id INTEGER REFERENCES gameweeks(id),
        expected_points DECIMAL(6,3) NOT NULL,
        confidence DECIMAL(4,3) NOT NULL,
        factors JSONB DEFAULT '{}',
        model_version VARCHAR(50) DEFAULT 'v1.0',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(player_id, gameweek_id)
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS transfer_recommendations (
        id SERIAL PRIMARY KEY,
        player_out_id INTEGER REFERENCES players(id),
        player_in_id INTEGER REFERENCES players(id),
        gameweek_id INTEGER REFERENCES gameweeks(id),
        expected_points_gain DECIMAL(6,3) NOT NULL,
        cost DECIMAL(6,2) NOT NULL,
        reason TEXT NOT NULL,
        confidence DECIMAL(4,3) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS captain_recommendations (
        id SERIAL PRIMARY KEY,
        player_id INTEGER REFERENCES players(id),
        gameweek_id INTEGER REFERENCES gameweeks(id),
        expected_points DECIMAL(6,3) NOT NULL,
        confidence DECIMAL(4,3) NOT NULL,
        reasoning TEXT[] DEFAULT '{}',
        rank INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(player_id, gameweek_id)
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS price_changes (
        id SERIAL PRIMARY KEY,
        player_id INTEGER REFERENCES players(id),
        current_price DECIMAL(4,1) NOT NULL,
        predicted_change DECIMAL(4,1) NOT NULL,
        confidence DECIMAL(4,3) NOT NULL,
        reason TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create indexes for performance
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_players_team_position ON players(team_id, position);
      CREATE INDEX IF NOT EXISTS idx_players_price ON players(price);
      CREATE INDEX IF NOT EXISTS idx_players_form ON players(form);
      CREATE INDEX IF NOT EXISTS idx_players_selected_by ON players(selected_by);
      CREATE INDEX IF NOT EXISTS idx_fixtures_gameweek ON fixtures(gameweek_id);
      CREATE INDEX IF NOT EXISTS idx_fixtures_teams ON fixtures(home_team_id, away_team_id);
      CREATE INDEX IF NOT EXISTS idx_player_stats_player_gameweek ON player_gameweek_stats(player_id, gameweek_id);
      CREATE INDEX IF NOT EXISTS idx_predictions_player_gameweek ON predictions(player_id, gameweek_id);
      CREATE INDEX IF NOT EXISTS idx_predictions_gameweek ON predictions(gameweek_id);
    `);

    console.log('✅ Database schema created successfully');
    
  } catch (error) {
    console.error('❌ Error setting up database:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  setupDatabase();
}

module.exports = { setupDatabase };