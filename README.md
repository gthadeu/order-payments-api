# Order Payment API 💳

API backend bem arquitetada para gerenciamento de pedidos e pagamentos, focada em **clareza, separação de responsabilidades e boas práticas**.

## Objetivo do Projeto

Este projeto foi criado para demonstrar:

- Arquitetura em camadas (Controller → Service → Repository)
- Separação clara de responsabilidades
- Validação robusta com Zod
- Error handling centralizado
- Uso correto de transações em banco de dados
- Type-safety com TypeScript + Prisma

Domínio: Sistema de pedidos e pagamentos (simples no domínio, forte na estrutura).

## Stack Tecnológica

| Tecnologia           | Justificativa                                           |
| -------------------- | ------------------------------------------------------- |
| Node.js + TypeScript | Type-safety, produtividade, mercado                     |
| Express              | Padrão de mercado, maduro, grande ecossistema           |
| Prisma               | Melhor autocomplete, migrations declarativas, type-safe |
| PostgreSQL           | Confiável, ACID, suporte a transações complexas         |
| Zod                  | Validação declarativa + inferência de tipos             |

## Arquitetura

Camadas (Layered Architecture):

HTTP Request (REST)
→ Controller (HTTP handling)
→ Service (Business Logic)
→ Repository (Data Access)
→ PostgreSQL Database

## Estrutura de Pastas

src/
├── errors/ # Custom error classes
│ └── app-error.ts
├── middlewares/ # Express middlewares
│ ├── validation.middleware.ts
│ └── error-handler.middleware.ts
├── dtos/ # Data Transfer Objects (Zod schemas)
│ ├── order.schema.ts
│ └── payment.schema.ts
├── repositories/ # Data access layer
│ ├── order.repository.ts
│ └── payment.repository.ts
├── services/ # Business logic
│ ├── order.service.ts
│ └── payment.service.ts
├── controllers/ # HTTP handlers
│ ├── order.controller.ts
│ └── payment.controller.ts
├── routes/ # Route definitions
│ ├── order.routes.ts
│ └── payment.routes.ts
└── server.ts # Entry point

## Decisões Técnicas

1. Por quê Prisma e não TypeORM?

Critério: Type-safety, Autocomplete, Migrations e Curva de aprendizado favorecem Prisma para este projeto.

2. Por quê Zod para validação?

Benefícios: Menos código, Type-safety automático (`z.infer<>`), mensagens de erro customizáveis e validações complexas (`.refine()`).

3. Por quê Custom Errors?

Benefícios: Controllers mais limpos, erros consistentes, fácil integração com logging e status codes corretos automaticamente.

4. Por quê Transações no Repository?

Benefícios: Atomicidade, consistência e isolamento dos dados. Trade-off: mantenha transações curtas.

## Como Rodar

Pré-requisitos:

- Node.js 18+
- PostgreSQL 15+
- npm ou yarn

Instalação:

```bash
git clone <repo-url>
cd order-payment-api
npm install
cp .env.example .env
# Editar .env com suas credenciais do PostgreSQL
```

Configurar Banco de Dados:

```bash
npx prisma migrate dev
npx prisma studio
```

Rodar aplicação:

```bash
npm run dev
# ou em produção
npm run build
npm start
```

API estará disponível em: http://localhost:3000

## Endpoints principais

Orders:

- POST /api/orders
- GET /api/orders/:id
- GET /api/orders/user/:userId

Payments:

- POST /api/orders/:orderId/payment
- GET /api/payments/:id

## Como Escalar (notas rápidas)

- Cache (Redis)
- Filas (Bull/BullMQ)
- Separar em microserviços (Order, Payment, Notification)
- Observabilidade (logs, métricas, APM)

## Testes (planejado)

Estrutura sugerida: tests/unit, tests/integration, tests/e2e. Ferramentas: Jest, Supertest, Testcontainers.

## Segurança (próximos passos)

- Autenticação (JWT), autorização, rate limiting, sanitize inputs, CORS, Helmet, HTTPS.

## Contribuindo

1. Fork

## Convenções de Commit

Usar Conventional Commits: feat:, fix:, docs:, refactor:, test:, chore:

## Licença

MIT

## Autor

Projeto de estudo e demonstração de arquitetura backend em Node.js + TypeScript.
