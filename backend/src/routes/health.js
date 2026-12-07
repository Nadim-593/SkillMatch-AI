const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

router.get('/', (req, res) => {
  const readyState = mongoose.connection.readyState;
  const dbStatus = READY_STATES[readyState] || 'unknown';
  const isConnected = readyState === 1;

  res.json({
    success: true,
    service: 'SkillMatch AI — Express Backend',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    database: {
      status: dbStatus,
      connected: isConnected,
      readyState,
      name: isConnected ? mongoose.connection.name : null,
    },
  });
});

module.exports = router;
