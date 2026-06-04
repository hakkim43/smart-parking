require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const DatabaseManager = require('./database/manager');
const ParkingAgent = require('./agent');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Static files from frontend
app.use(express.static(path.join(__dirname, '../../frontend')));

// Initialize database manager and agent
const db = new DatabaseManager();
const agent = new ParkingAgent();

// Routes

// Get parking statistics
app.get('/api/parking/stats', async (req, res) => {
  try {
    const stats = await db.getParkingStats();
    const total = stats.reduce((sum, stat) => sum + stat.total_spaces, 0);
    const available = stats.reduce((sum, stat) => sum + stat.available, 0);
    const occupied = stats.reduce((sum, stat) => sum + stat.occupied, 0);

    res.json({
      summary: {
        total,
        available,
        occupied,
        utilizationRate: ((occupied / total) * 100).toFixed(1)
      },
      byType: stats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get available spaces for specific vehicle type
app.get('/api/parking/available/:vehicleType', async (req, res) => {
  try {
    const { vehicleType } = req.params;
    const spaces = await db.getAvailableParkingSpaces(vehicleType);
    
    res.json({
      vehicleType,
      count: spaces.length,
      spaces: spaces.slice(0, 10) // Return first 10 for display
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Book parking space
app.post('/api/parking/book', async (req, res) => {
  try {
    const { vehicleType, vehicleNumber } = req.body;

    if (!vehicleType || !['car', 'bike', 'cycle'].includes(vehicleType)) {
      return res.status(400).json({ error: 'Invalid vehicle type' });
    }

    const result = await db.bookParkingSpace(vehicleType, vehicleNumber || null);
    res.json({
      success: true,
      booking: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Release parking space
app.post('/api/parking/release', async (req, res) => {
  try {
    const { recordId } = req.body;

    if (!recordId) {
      return res.status(400).json({ error: 'Record ID required' });
    }

    const result = await db.releaseParkingSpace(recordId);
    res.json({
      success: true,
      message: result.message
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Get parking history
app.get('/api/parking/history', async (req, res) => {
  try {
    const history = await db.getParkingHistory();
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get knowledge base for RAG
app.get('/api/knowledge', async (req, res) => {
  try {
    const { category, vehicleType } = req.query;
    const kb = await db.getKnowledgeBase(category, vehicleType);
    res.json(kb);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// AI Agent endpoint - Process queries with LangChain
app.post('/api/agent/query', async (req, res) => {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const result = await agent.processUserQuery(query);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: 'Agent processing failed',
      details: error.message
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Parking Management System is running' });
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════╗
║   Parking Management System Server Started    ║
║   🚗 100 Total Parking Spaces                  ║
║   • 50 Car spaces                              ║
║   • 40 Bike spaces                             ║
║   • 10 Cycle spaces                            ║
╚════════════════════════════════════════════════╝
Server running on: http://localhost:${PORT}
API Documentation: http://localhost:${PORT}/api
  `);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down gracefully...');
  await agent.close();
  process.exit(0);
});
