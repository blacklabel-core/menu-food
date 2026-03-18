# Food Label

Sistema de cardápio digital para restaurantes e estabelecimentos de alimentação.

Permite que donos de restaurantes criem cardápios online, recebam pedidos em tempo real e gerenciem seus estabelecimentos.

## Stack

- **Backend:** NestJS, TypeORM, PostgreSQL, Socket.io
- **Frontend:** Next.js 15, React 19, Zustand, Tailwind CSS

## Setup

### Requisitos

- Node.js 20+
- PostgreSQL 15+ (ou Docker)

### Banco de dados

```bash
cd backend
docker compose up -d
```

### Backend

```bash
cd backend
npm install
cp .env.example .env   # edite com suas credenciais
npm run start:dev
```

O servidor roda em `http://localhost:3001`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local   # edite se necessário
npm run dev
```

O app roda em `http://localhost:3000`.

## Funcionalidades

**Para donos de estabelecimento:**
- Cadastro e gerenciamento de múltiplos estabelecimentos
- Organização de produtos por categorias
- Upload de imagens
- Acompanhamento de pedidos em tempo real (WebSocket)
- Controle de status do pedido (pendente, aceito, preparando, pronto, entregue)
- Integração com WhatsApp

**Para clientes:**
- Cardápio acessível por link (`/slug-do-restaurante`)
- Busca e filtro por categoria
- Carrinho de compras persistente
- Checkout com escolha de pagamento (dinheiro, cartão, PIX)

## Variáveis de ambiente

### Backend (`backend/.env`)

| Variável | Descrição |
|----------|-----------|
| `PORT` | Porta do servidor (default: 3001) |
| `DB_HOST` | Host do PostgreSQL |
| `DB_PORT` | Porta do PostgreSQL |
| `DB_USERNAME` | Usuário do banco |
| `DB_PASSWORD` | Senha do banco |
| `DB_DATABASE` | Nome do banco |
| `JWT_SECRET` | Secret para tokens JWT (**obrigatório**) |
| `JWT_EXPIRES_IN` | Tempo de expiração do token (default: 7d) |
| `CORS_ORIGINS` | Origins permitidas, separadas por vírgula |

### Frontend (`frontend/.env.local`)

| Variável | Descrição |
|----------|-----------|
| `NEXT_PUBLIC_API_URL` | URL base da API (default: http://localhost:3001) |

## Licença

[MIT](LICENSE)
