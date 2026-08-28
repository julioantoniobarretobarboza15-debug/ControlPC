const express = require('express');

const authRoutes = require('./authRoutes');
const usuarioRoutes = require('./usuarioRoutes');
const salaRoutes = require('./salaRoutes');
const aparelhoRoutes = require('./aparelhoRoutes');
const retiradaRoutes = require('./retiradaRoutes');
const dashboardRoutes = require('./dashboardRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/usuarios', usuarioRoutes);
router.use('/salas', salaRoutes);
router.use('/aparelhos', aparelhoRoutes);
router.use('/retiradas', retiradaRoutes);
router.use('/dashboard', dashboardRoutes);

module.exports = router;
