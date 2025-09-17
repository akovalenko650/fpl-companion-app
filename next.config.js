/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    FPL_API_URL: process.env.FPL_API_URL || 'https://fantasy.premierleague.com/api',
    DATABASE_URL: process.env.DATABASE_URL || 'postgresql://localhost:5432/fpl_companion',
    REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  },
}

module.exports = nextConfig
