// Cria o primeiro usuário de Direção, necessário porque o autocadastro
// público (POST /api/auth/register) sempre cria contas como Operador.
// Uso: node src/database/seedAdmin.js "Nome" email@escola.com senha123
const bcrypt = require('bcrypt');
require('dotenv').config();
const db = require('./connection');

async function seed() {
  const [nome, email, senha] = process.argv.slice(2);

  if (!nome || !email || !senha) {
    console.log('Uso: node src/database/seedAdmin.js "Nome Completo" email@escola.com senha123');
    process.exit(1);
  }

  const [[cargoDirecao]] = await db.query(`SELECT id FROM cargos WHERE nivel = 4`);
  if (!cargoDirecao) {
    console.error('Cargo "Direção" não encontrado — rode "npm run db:migrate" primeiro.');
    process.exit(1);
  }

  const senha_hash = await bcrypt.hash(senha, 10);

  await db.query(
    'INSERT INTO usuarios (nome, email, senha_hash, cargo_id) VALUES (?, ?, ?, ?)',
    [nome, email, senha_hash, cargoDirecao.id]
  );

  console.log(`Usuário de Direção "${nome}" <${email}> criado com sucesso.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Erro ao criar usuário:', err.message);
  process.exit(1);
});
