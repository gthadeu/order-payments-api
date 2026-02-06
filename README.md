# Order Payment API 💳

API backend bem arquitetada para gerenciamento de pedidos e pagamentos, focada em **clareza, separação de responsabilidades e boas práticas**.

---

## 🎯 Objetivo do Projeto

Este projeto foi criado para demonstrar:

- ✅ Arquitetura em camadas (Controller → Service → Repository)
- ✅ Separação clara de responsabilidades
- ✅ Validação robusta com Zod
- ✅ Error handling centralizado
- ✅ Uso correto de transações em banco de dados
- ✅ Type-safety com TypeScript + Prisma

**Domínio:** Sistema de pedidos e pagamentos (simples no domínio, forte na estrutura).

---

## 🏗️ Stack Tecnológica

| Tecnologia               | Justificativa                                           |
| ------------------------ | ------------------------------------------------------- |
| **Node.js + TypeScript** | Type-safety, produtividade, mercado                     |
| **Express**              | Padrão de mercado, maduro, grande ecossistema           |
| **Prisma**               | Melhor autocomplete, migrations declarativas, type-safe |
| **PostgreSQL**           | Confiável, ACID, suporte a transações complexas         |
| **Zod**                  | Validação declarativa + inferência de tipos             |

---

## 📐 Arquitetura

### **Camadas (Layered Architecture)**

```
┌─────────────────────────────────────────┐
│          HTTP Request (REST)            │
└──────────────────┬──────────────────────┘
                   ↓
┌─────────────────────────────────────────┐
│  Controller (HTTP handling)             │
│  - Recebe request                       │
│  - Valida entrada (Zod middleware)      │
│  - Chama service                        │
│  - Retorna response                     │
└──────────────────┬──────────────────────┘
                   ↓
┌─────────────────────────────────────────┐
│  Service (Business Logic)               │
│  - Regras de negócio                    │
│  - Orquestra repositories               │
│  - Lança erros customizados             │
└──────────────────┬──────────────────────┘
                   ↓
┌─────────────────────────────────────────┐
│  Repository (Data Access)               │
│  - Queries Prisma                       │
│  - Transações                           │
│  - Acesso direto ao banco               │
└──────────────────┬──────────────────────┘
                   ↓
┌─────────────────────────────────────────┐
│         PostgreSQL Database             │
└─────────────────────────────────────────┘
```

### **Por quê essa separação?**

| Camada         | Responsabilidade  | Benefício                           |
| -------------- | ----------------- | ----------------------------------- |
| **Controller** | HTTP (req/res)    | Facilita trocar Express por Fastify |
| **Service**    | Lógica de negócio | Testável sem HTTP, reutilizável     |
| **Repository** | Acesso a dados    | Isola mudanças no Prisma/SQL        |

---

## 📂 Estrutura de Pastas

```
src/
├── errors/                 # Custom error classes
│   └── app-error.ts
│
├── middlewares/            # Express middlewares
│   ├── validation.middleware.ts
│   └── error-handler.middleware.ts
│
├── dtos/                   # Data Transfer Objects (Zod schemas)
│   ├── order.schema.ts
│   └── payment.schema.ts
│
├── repositories/           # Data access layer
│   ├── order.repository.ts
│   └── payment.repository.ts
│
├── services/               # Business logic
│   ├── order.service.ts
│   └── payment.service.ts
│
├── controllers/            # HTTP handlers
│   ├── order.controller.ts
│   └── payment.controller.ts
│
├── routes/                 # Route definitions
│   ├── order.routes.ts
│   └── payment.routes.ts
│
└── server.ts               # Entry point
```

### **Princípios aplicados:**

- ✅ **Separation of Concerns** → Cada camada tem uma responsabilidade
- ✅ **Dependency Inversion** → Service não conhece HTTP, Repository não conhece regras de negócio
- ✅ **Single Responsibility** → Cada arquivo tem um propósito claro

---

## 🔧 Decisões Técnicas

### **1. Por quê Prisma e não TypeORM?**

| Critério             | Prisma                   | TypeORM        |
| -------------------- | ------------------------ | -------------- |
| Type-safety          | ✅✅✅ Melhor do mercado | ✅✅ Bom       |
| Autocomplete         | ✅ Perfeito              | ⚠️ Limitado    |
| Migrations           | ✅ Declarativas          | ⚠️ Imperativas |
| Curva de aprendizado | ✅ Simples               | ⚠️ Média       |

**Trade-off:** Prisma tem menos controle em queries complexas, mas 95% dos casos resolve perfeitamente.

---

### **2. Por quê Zod para validação?**

```typescript
// Sem Zod (validação manual)
if (!data.items || data.items.length === 0) {
  throw new Error('Items required');
}
if (data.items[0].quantity <= 0) {
  throw new Error('Invalid quantity');
}
// ...10 linhas depois

// Com Zod (declarativo)
const schema = z.object({
  items: z.array(...).min(1, 'Items required')
});
```

**Benefícios:**

- ✅ Menos código
- ✅ Type-safety automático (`z.infer<>`)
- ✅ Mensagens de erro customizáveis
- ✅ Validações complexas (`.refine()`)

---

### **3. Por quê Custom Errors?**

**Antes:**

```typescript
if (!order) {
  res.status(404).json({ error: "Not found" });
  return;
}
```

**Depois:**

```typescript
if (!order) {
  throw new NotFoundError("Order");
}
```

**Benefícios:**

- ✅ Controller 70% mais limpo
- ✅ Erros consistentes em toda API
- ✅ Fácil adicionar logging (Sentry, Winston)
- ✅ Status codes corretos automaticamente

---

### **4. Por quê Transações no Repository?**

```typescript
// Criar Order + OrderItems + Payment em transação
await prisma.$transaction(async (tx) => {
  const order = await tx.order.create(...);
  const items = await tx.orderItem.createMany(...);
  const payment = await tx.payment.create(...);
  return { order, items, payment };
});
```

**Por quê?**

- ✅ **Atomicidade** → Tudo ou nada (se falhar, rollback automático)
- ✅ **Consistência** → Evita dados órfãos
- ✅ **Isolamento** → Outras transactions não veem dados parciais

**Trade-off:** Transações longas podem travar o banco. Solução: manter transações curtas e focadas.

---

## 🚀 Como Rodar

### **1. Pré-requisitos**

- Node.js 18+
- PostgreSQL 15+
- npm ou yarn

---

### **2. Instalação**

```bash
# Clonar repositório
git clone <repo-url>
cd order-payment-api

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com suas credenciais do PostgreSQL
```

---

### **3. Configurar Banco de Dados**

```bash
# Rodar migrations
npx prisma migrate dev

# (Opcional) Visualizar banco com Prisma Studio
npx prisma studio
```

---

### **4. Rodar aplicação**

```bash
# Desenvolvimento (hot reload)
npm run dev

# Produção
npm run build
npm start
```

**API estará disponível em:** `http://localhost:3000`

---

## 📡 Endpoints

### **Orders**

| Método | Endpoint                   | Descrição                 |
| ------ | -------------------------- | ------------------------- |
| `POST` | `/api/orders`              | Criar pedido              |
| `GET`  | `/api/orders/:id`          | Buscar pedido por ID      |
| `GET`  | `/api/orders/user/:userId` | Listar pedidos de usuário |

### **Payments**

| Método | Endpoint                       | Descrição               |
| ------ | ------------------------------ | ----------------------- |
| `POST` | `/api/orders/:orderId/payment` | Processar pagamento     |
| `GET`  | `/api/payments/:id`            | Buscar pagamento por ID |

---

## 🧪 Exemplos de Uso

### **Criar pedido**

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-123",
    "items": [
      {
        "productName": "Notebook",
        "quantity": 1,
        "unitPrice": 3500.00
      }
    ]
  }'
```

### **Processar pagamento PIX**

```bash
curl -X POST http://localhost:3000/api/orders/{orderId}/payment \
  -H "Content-Type: application/json" \
  -d '{
    "method": "PIX",
    "amount": 3500.00
  }'
```

### **Processar pagamento com Cartão**

```bash
curl -X POST http://localhost:3000/api/orders/{orderId}/payment \
  -H "Content-Type: application/json" \
  -d '{
    "method": "CREDIT_CARD",
    "amount": 3500.00,
    "cardNumber": "4111111111111111",
    "cardHolderName": "João Silva",
    "cardExpiryDate": "12/28",
    "cardCvv": "123"
  }'
```

---

## 📈 Como Escalar

### **1. Adicionar Cache (Redis)**

```typescript
// Antes
async getOrderById(id: string) {
  return await this.repository.findById(id);
}

// Depois
async getOrderById(id: string) {
  const cached = await redis.get(`order:${id}`);
  if (cached) return JSON.parse(cached);

  const order = await this.repository.findById(id);
  await redis.set(`order:${id}`, JSON.stringify(order), 'EX', 300);
  return order;
}
```

---

### **2. Adicionar Filas (Bull/BullMQ)**

Para processar pagamentos de forma assíncrona:

```typescript
// Controller envia job para fila
await paymentQueue.add("process", { orderId, paymentData });

// Worker processa em background
paymentQueue.process("process", async (job) => {
  await paymentService.processPayment(job.data.orderId, job.data.paymentData);
});
```

---

### **3. Separar em Microserviços**

Quando a API crescer, pode-se separar:

```
Order Service    → Gerencia pedidos
Payment Service  → Processa pagamentos
Notification Service → Envia emails/SMS
```

**Comunicação:** REST, gRPC ou mensageria (RabbitMQ, Kafka)

---

### **4. Adicionar Observabilidade**

```typescript
// Exemplo com Winston (logs)
logger.info("Order created", { orderId, userId });

// Exemplo com Prometheus (métricas)
orderCreatedCounter.inc();

// Exemplo com Sentry (erros)
Sentry.captureException(error);
```

---

### **5. Rate Limiting**

```typescript
import rateLimit from "express-rate-limit";

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // 100 requests por IP
});

app.use("/api", limiter);
```

---

## 🧪 Testes (Futuro)

Estrutura sugerida para testes:

```
tests/
├── unit/
│   ├── services/
│   │   ├── order.service.spec.ts
│   │   └── payment.service.spec.ts
│   └── repositories/
│       └── order.repository.spec.ts
│
├── integration/
│   ├── orders.test.ts
│   └── payments.test.ts
│
└── e2e/
    └── full-flow.test.ts
```

**Ferramentas recomendadas:**

- **Jest** → Unit + Integration tests
- **Supertest** → Testes HTTP
- **Testcontainers** → PostgreSQL em Docker para testes

---

## 🔐 Segurança (Próximos Passos)

- [ ] Adicionar autenticação (JWT)
- [ ] Adicionar autorização (roles/permissions)
- [ ] Implementar rate limiting
- [ ] Sanitizar inputs (prevenir SQL injection)
- [ ] Adicionar CORS configurado
- [ ] Usar Helmet.js (security headers)
- [ ] Validar uploads de arquivo
- [ ] Implementar HTTPS em produção

---

## 📊 Monitoramento (Próximos Passos)

- [ ] APM (New Relic, DataDog)
- [ ] Logs estruturados (Winston + ELK)
- [ ] Métricas (Prometheus + Grafana)
- [ ] Error tracking (Sentry)
- [ ] Uptime monitoring (Pingdom, UptimeRobot)

---

## 📄 Licença

MIT

---

## 👨‍💻 Autor

Desenvolvido como projeto de estudo de arquitetura backend.

**Objetivo:** Demonstrar boas práticas de desenvolvimento Node.js + TypeScript.

---

## 🎓 Aprendizados

Este projeto cobre:

- ✅ Arquitetura em camadas
- ✅ Dependency Injection (implícito via construtores)
- ✅ Error handling centralizado
- ✅ Validação robusta com schemas
- ✅ Transações de banco de dados
- ✅ Type-safety end-to-end
- ✅ RESTful API design
- ✅ Separation of concerns

---

**⭐ Se este projeto te ajudou, deixe uma estrela!**
