const fs = require('fs').promises;
const path = require('path');

// Utility function for calculating mean
function mean(arr) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

/*
 In-memory cache for statistics
 NOTE: For production environments with multiple server instances,
 consider replacing with external caching solutions like Redis or Valkey
 to ensure consistency across instances.
 */
class StatsCache {
  constructor(dataPath) {
    this.dataPath = dataPath;
    this.cache = null;
    this.watcher = null;
    this.isInitialized = false;
  }

  /*
   Initialize the cache and set up file watching
   */
  async initialize() {
    if (this.isInitialized) return;

    // Calculate initial stats
    await this.refreshCache();

    // Watch for file changes
    // NOTE: fs.watch is used here for simplicity. For production,
    // consider using a more robust solution like 'chokidar' package
    this.watcher = fs.watch(this.dataPath, async (eventType) => {
      if (eventType === 'change') {
        console.log('Data file changed, refreshing stats cache...');
        await this.refreshCache();
      }
    });

    this.isInitialized = true;
    console.log('Stats cache initialized with file watching');
  }

  /**
   Recalculate and update the cached statistics
   */
  async refreshCache() {
    try {
      const raw = await fs.readFile(this.dataPath, 'utf-8');
      const items = JSON.parse(raw);
      
      this.cache = {
        total: items.length,
        averagePrice: items.length > 0 ? mean(items.map(item => item.price)) : 0,
        lastUpdated: new Date().toISOString()
      };
      
      console.log('Stats cache refreshed:', this.cache);
    } catch (err) {
      console.error('Error refreshing stats cache:', err);
      throw err;
    }
  }

  /**
   Get cached statistics
   @returns {Object} Cached stats object
   */
  getStats() {
    if (!this.cache) {
      throw new Error('Stats cache not initialized. Call initialize() first.');
    }
    return { ...this.cache };
  }

  /**
   Cleanup: stop watching file
   */
  destroy() {
    if (this.watcher) {
      this.watcher.close();
      console.log('Stats cache watcher closed');
    }
  }
}

module.exports = { mean, StatsCache };