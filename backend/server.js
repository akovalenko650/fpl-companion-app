const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
require('dotenv').config();

const { setupDatabase } = require('./services/database');
const { setupRedis } = require('./services/redis');
const logger = require('./services/logger');

// Import routes
const playerRoutes = require('./api/routes/players');
const predictionRoutes = require('./api/routes/predictions');
const transferRoutes = require('./api/routes/transfers');
const captainRoutes = require('./api/routes/captaincy');
const teamRoutes = require('./api/routes/teams');
const fixtureRoutes = require('./api/routes/fixtures');
const simulatorRoutes = require('./api/routes/simulator');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(compression());
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0'
  });
});

// API routes
app.use('/api/players', playerRoutes);
app.use('/api/predictions', predictionRoutes);
app.use('/api/transfers', transferRoutes);
app.use('/api/captaincy', captainRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/fixtures', fixtureRoutes);
app.use('/api/simulator', simulatorRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Initialize services and start server
async function startServer() {
  try {
    await setupDatabase();
    logger.info('Database connected successfully');
    
    await setupRedis();
    logger.info('Redis connected successfully');
    
    app.listen(PORT, () => {
      logger.info(`🚀 FPL Companion API server running on port ${PORT}`);
      logger.info(`📊 Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

module.exports = app;