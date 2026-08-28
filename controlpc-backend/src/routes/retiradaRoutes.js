const express = require('express');
const retiradaController = require('../controllers/retiradaController');
const autenticar = require('../middlewares/auth');
const permitir = require('../middlewares/permissao');
const { REQUISITO } = require('../config/permissoes');

const router = express.Router();

router.use(autenticar);

// Tela de devolução: pesquisar retirada (por professor, aluno líder, código ou data)
router.get('/', permitir(REQUISITO.REGISTRAR_RETIRADA), retiradaController.pesquisar);
router.get('/:id', permitir(REQUISITO.REGISTRAR_RETIRADA), retiradaController.buscarPorId);

// Confirmar retirada em lote
router.post('/', permitir(REQUISITO.REGISTRAR_RETIRADA), retiradaController.criar);

// Botão "DEVOLVER TODOS"
router.post('/:id/devolucao', permitir(REQUISITO.REGISTRAR_DEVOLUCAO), retiradaController.devolver);

module.exports = router;
