require('dotenv').config();
const express = require('express');
const sequelize = require('./config/database');
const taskRoutes = require('./routes/tasks');
const errorHandler = require('./middleware/errorHandler');
const ApiError = require('./utils/ApiError');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware layer: safely parse incoming JSON bodies ---
app.use(express.json());

// --- Health check ---
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

// --- Route mounting ---
app.use('/api/tasks', taskRoutes);

// --- 404 fallback for unknown routes ---
app.use((req, res, next) => {
  next(new ApiError(404, `Route ${req.method} ${req.originalUrl} not found`));
});

// --- Global error-handling middleware (must be registered last) ---
app.use(errorHandler);

async function start() {
  try {
    await sequelize.authenticate();
    await sequelize.sync(); // creates the tasks table if it doesn't exist
    console.log('Database connection established and models synced.');

    app.listen(PORT, () => {
      console.log(`To-Do API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Unable to start server:', err);
    process.exit(1);
  }
}

start();

module.exports = app;
