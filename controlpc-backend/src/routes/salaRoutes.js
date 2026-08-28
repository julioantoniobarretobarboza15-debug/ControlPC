const express = require('express');
const salaController = require('../controllers/salaController');
const autenticar = require('../middlewares/auth');
const permitir = require('../middlewares/permissao');
const { REQUISITO } = require('../config/permissoes');

const router = express.Router();

router.use(autenticar);

router.get('/', permitir(REQUISITO.CONSULTAR_APARELHOS), salaController.listar);
router.get('/:id', permitir(REQUISITO.CONSULTAR_APARELHOS), salaController.buscarPorId);

router.post('/', permitir(REQUISITO.CADASTRAR_SALA), salaController.criar);
router.put('/:id', permitir(REQUISITO.CADASTRAR_SALA), salaController.atualizar);
router.delete('/:id', permitir(REQUISITO.CADASTRAR_SALA), salaController.desativar);

// Baias (bahia = slot físico do carrinho/sala) seguem a mesma regra da sala
router.post('/:id/baias', permitir(REQUISITO.CADASTRAR_SALA), salaController.criarBaia);

module.exports = router;
