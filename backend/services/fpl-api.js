const axios = require('axios');
const logger = require('./logger');

const FPL_BASE_URL = 'https://fantasy.premierleague.com/api';

class FPLApiService {
  constructor() {
    this.baseURL = FPL_BASE_URL;
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
  }

  async makeRequest(endpoint, useCache = true) {
    const cacheKey = endpoint;
    const cached = this.cache.get(cacheKey);
    
    if (useCache && cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      logger.info(`Cache hit for ${endpoint}`);
      return cached.data;
    }

    try {
      logger.info(`Making FPL API request to ${endpoint}`);
      const response = await axios.get(`${this.baseURL}${endpoint}`, {
        timeout: 10000,
        headers: {
          'User-Agent': 'FPL-Companion/1.0'
        }
      });

      const data = response.data;
      
      if (useCache) {
        this.cache.set(cacheKey, {
          data,
          timestamp: Date.now()
        });
      }

      return data;
    } catch (error) {
      logger.error(`FPL API request failed for ${endpoint}:`, error.message);
      throw new Error(`FPL API request failed: ${error.message}`);
    }
  }

  // Get bootstrap static data (teams, players, gameweeks, etc.)
  async getBootstrapStatic() {
    return await this.makeRequest('/bootstrap-static/');
  }

  // Get live data for current gameweek
  async getLiveData(gameweek = null) {
    const endpoint = gameweek ? `/event/${gameweek}/live/` : '/live/';
    return await this.makeRequest(endpoint);
  }

  // Get fixtures
  async getFixtures() {
    return await this.makeRequest('/fixtures/');
  }

  // Get gameweek data
  async getGameweekData(gameweek) {
    return await this.makeRequest(`/event/${gameweek}/picks/`);
  }

  // Get player history
  async getPlayerHistory(playerId) {
    return await this.makeRequest(`/element-summary/${playerId}/`);
  }

  // Get team data
  async getTeamData(teamId) {
    return await this.makeRequest(`/entry/${teamId}/`);
  }

  // Get league data
  async getLeagueData(leagueId) {
    return await this.makeRequest(`/leagues-classic/${leagueId}/standings/`);
  }

  // Get current gameweek
  async getCurrentGameweek() {
    const bootstrap = await this.getBootstrapStatic();
    const events = bootstrap.events;
    const currentEvent = events.find(event => event.is_current);
    return currentEvent ? currentEvent.id : null;
  }

  // Get next gameweek
  async getNextGameweek() {
    const bootstrap = await this.getBootstrapStatic();
    const events = bootstrap.events;
    const nextEvent = events.find(event => event.is_next);
    return nextEvent ? nextEvent.id : null;
  }

  // Clear cache
  clearCache() {
    this.cache.clear();
    logger.info('FPL API cache cleared');
  }

  // Get cache stats
  getCacheStats() {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.keys())
    };
  }
}

// Create singleton instance
const fplApi = new FPLApiService();

module.exports = fplApi;

