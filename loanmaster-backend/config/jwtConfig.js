module.exports = {
    jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    jwtExpiration: '7d',
    jwtRefreshExpiration: '30d'
  };