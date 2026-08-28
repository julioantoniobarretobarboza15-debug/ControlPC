const express = require('express');
const usuarioController = require('../controllers/usuarioController');
const autenticar = require('../middlewares/auth');
const permitir = require('../middlewares/permissao');
const { REQUISITO } = require('../config/permissoes');

const router = express.Router();

router.use(autenticar);

// Consultar usuários exige ao menos Coordenação (quem gerencia PAETs/operadores)
router.get('/', permitir(REQUISITO.GERENCIAR_PAETS), usuarioController.listar);
router.get('/:id', permitir(REQUISITO.GERENCIAR_PAETS), usuarioController.buscarPorId);

// Criar/editar: a checagem fina de "qual cargo pode gerenciar qual" é
// feita dentro do usuarioService — aqui só garantimos o piso mínimo (Coordenação)
router.post('/', permitir(REQUISITO.GERENCIAR_PAETS), usuarioController.criar);
router.put('/:id', permitir(REQUISITO.GERENCIAR_PAETS), usuarioController.atualizar);
router.delete('/:id', permitir(REQUISITO.GERENCIAR_PAETS), usuarioController.desativar);

module.exports = router;
