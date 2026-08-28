const bcrypt = require('bcrypt');
const usuarioModel = require('../models/usuarioModel');
const cargoModel = require('../models/cargoModel');
const AppError = require('../utils/AppError');
const { NIVEL } = require('../config/permissoes');
const { SALT_ROUNDS: SALT } = require('./authService');

// Regra fina de "quem pode gerenciar quem", além do nivelMinimo genérico
// já checado pelo middleware de rota:
//   Direção (4)     -> gerencia qualquer cargo
//   Coordenação (3) -> gerencia apenas PAET (2) e Operador (1)
function podeGerenciarCargo(nivelQuemPede, nivelDoAlvo) {
  if (nivelQuemPede >= NIVEL.DIRECAO) return true;
  if (nivelQuemPede >= NIVEL.COORDENACAO) return nivelDoAlvo <= NIVEL.PAET;
  return false;
}

async function listar() {
  return usuarioModel.listar();
}

async function buscarPorId(id) {
  const usuario = await usuarioModel.buscarPorId(id);
  if (!usuario) throw new AppError('Usuário não encontrado.', 404);
  return usuario;
}

async function criar(dadosNovoUsuario, quemPede) {
  const { nome, email, senha, cargo_id } = dadosNovoUsuario;
  if (!nome || !email || !senha || !cargo_id) {
    throw new AppError('Preencha nome, e-mail, senha e cargo.', 400);
  }

  const cargoAlvo = await cargoModel.buscarPorId(cargo_id);
  if (!cargoAlvo) throw new AppError('Cargo inválido.', 400);

  if (!podeGerenciarCargo(quemPede.nivel, cargoAlvo.nivel)) {
    throw new AppError('Você não tem permissão para cadastrar esse cargo.', 403);
  }

  if (await usuarioModel.emailExiste(email)) {
    throw new AppError('Já existe uma conta com esse e-mail.', 409);
  }

  const senha_hash = await bcrypt.hash(senha, SALT);
  return usuarioModel.criar({ nome, email, senha_hash, cargo_id });
}

async function atualizar(id, dados, quemPede) {
  const usuarioAtual = await buscarPorId(id);

  if (!podeGerenciarCargo(quemPede.nivel, usuarioAtual.cargo_nivel)) {
    throw new AppError('Você não tem permissão para editar esse usuário.', 403);
  }

  if (dados.cargo_id) {
    const novoCargo = await cargoModel.buscarPorId(dados.cargo_id);
    if (!novoCargo) throw new AppError('Cargo inválido.', 400);
    if (!podeGerenciarCargo(quemPede.nivel, novoCargo.nivel)) {
      throw new AppError('Você não tem permissão para promover a esse cargo.', 403);
    }
  }

  return usuarioModel.atualizar(id, dados);
}

async function desativar(id, quemPede) {
  const usuarioAtual = await buscarPorId(id);

  if (!podeGerenciarCargo(quemPede.nivel, usuarioAtual.cargo_nivel)) {
    throw new AppError('Você não tem permissão para remover esse usuário.', 403);
  }
  if (usuarioAtual.id === quemPede.id) {
    throw new AppError('Você não pode desativar seu próprio usuário.', 400);
  }

  await usuarioModel.desativar(id);
  return { mensagem: 'Usuário desativado.' };
}

module.exports = { listar, buscarPorId, criar, atualizar, desativar };
