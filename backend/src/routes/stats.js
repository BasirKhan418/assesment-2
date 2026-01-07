const express = require('express');
const path = require('path');
const { StatsCache } = require('../utils/stats');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// Initialize in-memory cache with file watching
// NOTE: In production with multiple server instances, consider using
// Redis or Valkey for shared caching across instances
const statsCache = new StatsCache(DATA_PATH);

// Initialize cache on module load
statsCache.initialize().catch(err => {
  console.error('Failed to initialize stats cache:', err);
});

// GET /api/stats
// Now returns cached results instead of recalculating on every request
router.get('/', async (req, res, next) => {
  try {
    // Ensure cache is initialized
    if (!statsCache.isInitialized) {
      await statsCache.initialize();
    }
    
    // Return cached stats (no file I/O or calculation on request)
    const stats = statsCache.getStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

// Cleanup on module unload
process.on('exit', () => {
  statsCache.destroy();
});

module.exports = router;