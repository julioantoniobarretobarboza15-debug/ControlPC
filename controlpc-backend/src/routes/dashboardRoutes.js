const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const autenticar = require('../middlewares/auth');
const permitir = require('../middlewares/permissao');
const { REQUISITO } = require('../config/permissoes');

const router = express.Router();

router.use(autenticar);
router.get('/', permitir(REQUISITO.CONSULTAR_APARELHOS), dashboardController.visaoGeral);

module.exports = router;
