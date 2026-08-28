const express = require('express');
const aparelhoController = require('../controllers/aparelhoController');
const autenticar = require('../middlewares/auth');
const permitir = require('../middlewares/permissao');
const { REQUISITO } = require('../config/permissoes');

const router = express.Router();

router.use(autenticar);

// Consulta/tela "Aparelhos": qualquer nível autenticado (Operador+)
router.get('/', permitir(REQUISITO.CONSULTAR_APARELHOS), aparelhoController.listar);
router.get('/:id', permitir(REQUISITO.CONSULTAR_APARELHOS), aparelhoController.buscarPorId);

// Cadastro/edição: PAET+
router.post('/', permitir(REQUISITO.CADASTRAR_APARELHO), aparelhoController.criar);
router.put('/:id', permitir(REQUISITO.EDITAR_APARELHO), aparelhoController.atualizar);

// Chamado técnico: qualquer operador pode abrir, fechar exige PAET+
router.post('/:id/chamado', permitir(REQUISITO.ABRIR_CHAMADO), aparelhoController.abrirChamado);
router.delete('/:id/chamado', permitir(REQUISITO.EDITAR_APARELHO), aparelhoController.fecharChamado);

// Excluir (descartar) exige Direção
router.delete('/:id', permitir(REQUISITO.EXCLUIR_APARELHO), aparelhoController.descartar);

module.exports = router;
