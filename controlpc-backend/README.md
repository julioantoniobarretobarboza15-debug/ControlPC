# ControlPC — Backend

API do sistema de controle de notebooks/tablets da sala de informática.
Node.js + Express + MySQL, seguindo a estrutura e o banco definidos no planejamento.

## Estrutura

```
src/
├── server.js          # ponto de entrada
├── app.js             # configuração do Express (middlewares, rotas)
├── config/
│   └── permissoes.js  # níveis de cargo e nível mínimo por ação
├── database/
│   ├── connection.js  # pool de conexão mysql2
│   ├── schema.sql      # criação de tabelas + seed dos cargos
│   ├── migrate.js      # aplica o schema.sql (npm run db:migrate)
│   └── seedAdmin.js    # cria o primeiro usuário de Direção
├── middlewares/
│   ├── auth.js          # valida o JWT
│   ├── permissao.js     # bloqueia rota por nível de cargo
│   └── errorHandler.js  # resposta de erro padronizada
├── models/       # SQL puro (mysql2), uma tabela por arquivo
├── services/     # regras de negócio e validações
├── controllers/  # tradução HTTP <-> service
└── routes/       # define método + path + permissão de cada endpoint
```

## Como rodar

```bash
npm install
cp .env.example .env        # depois edite com os dados do seu MySQL
npm run db:migrate          # cria o banco "controlpc" e as tabelas
node src/database/seedAdmin.js "Direção Escolar" direcao@escola.com senha123
npm run dev                 # sobe em http://localhost:3333
```

A partir daí, qualquer outro usuário pode ser criado por esse admin em
`POST /api/usuarios`, ou se autocadastrar (entra sempre como Operador) em
`POST /api/auth/register`.

## Autenticação

Todas as rotas (exceto `/api/auth/*`) exigem o cabeçalho:

```
Authorization: Bearer <token retornado no login>
```

## Permissões (mesma tabela do planejamento)

| Ação                  | Operador | PAET | Coordenação | Direção |
|------------------------|:---:|:---:|:---:|:---:|
| Consultar aparelhos     | ✅ | ✅ | ✅ | ✅ |
| Registrar retirada      | ✅ | ✅ | ✅ | ✅ |
| Registrar devolução     | ✅ | ✅ | ✅ | ✅ |
| Cadastrar aparelho      | ❌ | ✅ | ✅ | ✅ |
| Cadastrar sala          | ❌ | ❌ | ✅ | ✅ |
| Gerenciar PAETs         | ❌ | ❌ | ✅ | ✅ |
| Gerenciar operadores    | ❌ | ❌ | ❌ | ✅ |
| Gerenciar coordenação   | ❌ | ❌ | ❌ | ✅ |
| Excluir (descartar) aparelho | ❌ | ❌ | ❌ | ✅ |

Aplicada em duas camadas: o `permitir(nivelMinimo)` nas rotas garante o piso
mínimo, e o `usuarioService` faz a checagem fina de "quem pode gerenciar
qual cargo" nas rotas de usuários.

## Endpoints

```
POST   /api/auth/login              { email|usuario, senha }
POST   /api/auth/register           { nome, email, senha }          -> sempre cria Operador

GET    /api/usuarios
GET    /api/usuarios/:id
POST   /api/usuarios                { nome, email, senha, cargo_id }
PUT    /api/usuarios/:id
DELETE /api/usuarios/:id            -> soft delete (ativo = false)

GET    /api/salas
GET    /api/salas/:id               -> inclui as baias da sala
POST   /api/salas                   { nome, bloco, numero, descricao }
PUT    /api/salas/:id
DELETE /api/salas/:id               -> soft delete
POST   /api/salas/:id/baias         { numero, status }

GET    /api/aparelhos?tipo=&marca=&modelo=&sala_id=&status=&numero_patrimonio=
GET    /api/aparelhos/:id
POST   /api/aparelhos               { numero_patrimonio, tipo, marca, modelo, numero_serie, sala_id, baia_id }
PUT    /api/aparelhos/:id
POST   /api/aparelhos/:id/chamado   { numero_chamado }   -> abre chamado técnico
DELETE /api/aparelhos/:id/chamado   -> fecha chamado, volta a "Funcionando"
DELETE /api/aparelhos/:id           -> descarta (soft delete, exige Direção)

GET    /api/retiradas?professor=&aluno_lider=&id=&data=&status=
GET    /api/retiradas/:id
POST   /api/retiradas               { responsavel_professor, aluno_lider, observacao, aparelho_ids: [1,2,3] }
POST   /api/retiradas/:id/devolucao -> devolve o lote inteiro

GET    /api/dashboard               -> contagens para a "Visão geral"
```

## Decisões importantes

- **Nada é apagado fisicamente.** Usuários, salas e aparelhos usam
  `ativo`/`status` para "excluir" e manter o histórico das retiradas íntegro.
- **"Em uso" não é um status gravado.** É calculado em tempo real: se o
  aparelho está vinculado a uma retirada com `status = 'Em aberto'`, ele
  aparece como `status_atual: "Em uso"` — o campo `status` da tabela guarda
  só `Funcionando | Em manutenção | Descartado`. Isso evita os dois campos
  ficarem dessincronizados (exatamente o problema que o planejamento
  original queria evitar).
- **Retirada em lote é transacional**: o cabeçalho (`retiradas`) e os itens
  (`retirada_aparelhos`) são gravados numa única transação — se um aparelho
  do lote falhar a validação, nada é salvo.
- **Senhas** ficam com hash `bcrypt`; nunca em texto puro.
