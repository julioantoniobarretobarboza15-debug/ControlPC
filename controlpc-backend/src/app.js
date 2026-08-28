const express = require('express');
const cors = require('cors');
require('dotenv').config();

const rotas = require('./routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', servico: 'ControlPC API' });
});

app.use('/api', rotas);

// rota inexistente
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada.' });
});

// sempre por último
app.use(errorHandler);

module.exports = app;
