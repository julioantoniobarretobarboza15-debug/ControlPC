// Aplica o schema.sql no banco configurado no .env
// Uso: npm run db:migrate
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrate() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
  });

  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

  console.log('Aplicando schema.sql...');
  await connection.query(sql);
  console.log('Banco "controlpc" criado/atualizado com sucesso.');

  await connection.end();
}

migrate().catch((err) => {
  console.error('Erro ao aplicar o schema:', err.message);
  process.exit(1);
});
