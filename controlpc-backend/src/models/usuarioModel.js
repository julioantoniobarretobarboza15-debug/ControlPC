const db = require('../database/connection');

const SELECT_BASE = `
  SELECT u.id, u.nome, u.email, u.ativo, u.created_at,
         c.id AS cargo_id, c.nome AS cargo_nome, c.nivel AS cargo_nivel
  FROM usuarios u
  JOIN cargos c ON c.id = u.cargo_id
`;

async function listar({ apenasAtivos = true } = {}) {
  const where = apenasAtivos ? 'WHERE u.ativo = TRUE' : '';
  const [linhas] = await db.query(`${SELECT_BASE} ${where} ORDER BY c.nivel DESC, u.nome`);
  return linhas;
}

async function buscarPorId(id) {
  const [linhas] = await db.query(`${SELECT_BASE} WHERE u.id = ?`, [id]);
  return linhas[0] || null;
}

// Usado só no login: também retorna o hash da senha
async function buscarPorEmailComSenha(email) {
  const [linhas] = await db.query(
    `SELECT u.id, u.nome, u.email, u.senha_hash, u.ativo,
            c.id AS cargo_id, c.nome AS cargo_nome, c.nivel AS cargo_nivel
     FROM usuarios u
     JOIN cargos c ON c.id = u.cargo_id
     WHERE u.email = ?`,
    [email]
  );
  return linhas[0] || null;
}

async function emailExiste(email) {
  const [linhas] = await db.query('SELECT id FROM usuarios WHERE email = ?', [email]);
  return linhas.length > 0;
}

async function criar({ nome, email, senha_hash, cargo_id }) {
  const [resultado] = await db.query(
    'INSERT INTO usuarios (nome, email, senha_hash, cargo_id) VALUES (?, ?, ?, ?)',
    [nome, email, senha_hash, cargo_id]
  );
  return buscarPorId(resultado.insertId);
}

async function atualizar(id, { nome, email, cargo_id }) {
  await db.query(
    'UPDATE usuarios SET nome = COALESCE(?, nome), email = COALESCE(?, email), cargo_id = COALESCE(?, cargo_id) WHERE id = ?',
    [nome, email, cargo_id, id]
  );
  return buscarPorId(id);
}

async function atualizarSenha(id, senha_hash) {
  await db.query('UPDATE usuarios SET senha_hash = ? WHERE id = ?', [senha_hash, id]);
}

// Nunca apaga fisicamente — mantém histórico (retiradas referenciam usuario_id)
async function desativar(id) {
  await db.query('UPDATE usuarios SET ativo = FALSE WHERE id = ?', [id]);
}

async function reativar(id) {
  await db.query('UPDATE usuarios SET ativo = TRUE WHERE id = ?', [id]);
}

module.exports = {
  listar,
  buscarPorId,
  buscarPorEmailComSenha,
  emailExiste,
  criar,
  atualizar,
  atualizarSenha,
  desativar,
  reativar,
};
