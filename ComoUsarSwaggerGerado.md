# 🚀 Como Usar o Swagger Gerado

## 📖 Índice
1. [Integração com Express.js](#integração-com-expressjs)
2. [Visualização no Swagger UI](#visualização-no-swagger-ui)
3. [Uso no Postman](#uso-no-postman)
4. [Geração de Código](#geração-de-código)

---

## 1️⃣ Integração com Express.js

### Opção A: Servir com swagger-ui-express

**Passo 1: Instalar dependências**
```bash
npm install swagger-ui-express
```

**Passo 2: Salvar o JSON gerado**

Salve o JSON baixado do DocFlow como `swagger.json` na raiz do seu projeto:

```
seu-projeto/
├── src/
│   ├── routes/
│   └── ...
├── swagger.json          ← Arquivo gerado pelo DocFlow
├── server.js
└── package.json
```

**Passo 3: Configurar no servidor**

```javascript
// server.js
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');

const app = express();

// ... suas rotas normais ...

// Rota de documentação
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.listen(3000, () => {
  console.log('Server running on port 3000');
  console.log('API Docs available at http://localhost:3000/api-docs');
});
```

**Resultado**: Acesse `http://localhost:3000/api-docs` para ver sua API documentada!

---

### Opção B: Gerar dinamicamente (Produção)

Para ambientes de produção, você pode gerar o Swagger automaticamente:

```javascript
// src/swagger/generator.js
const swaggerJsDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Minha API',
      version: '1.0.0',
      description: 'API documentation'
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: 'Development server'
      }
    ]
  },
  // Cole aqui o conteúdo do swagger.json gerado pelo DocFlow
  apis: ['./swagger.json']
};

module.exports = swaggerJsDoc(options);
```

```javascript
// server.js
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpecs = require('./src/swagger/generator');

const app = express();

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

app.listen(3000);
```

---

## 2️⃣ Visualização no Swagger UI

### Método 1: Swagger Editor Online

1. Acesse: https://editor.swagger.io
2. Clique em "File" → "Import file"
3. Selecione o `swagger.json` baixado
4. Veja a documentação interativa!

**OU use o botão "Editor" no DocFlow** que abre automaticamente!

### Método 2: Swagger UI Local

**Instalar globalmente:**
```bash
npm install -g swagger-ui-watcher
```

**Executar:**
```bash
swagger-ui-watcher swagger.json
```

Abre automaticamente em `http://localhost:8000`

---

## 3️⃣ Uso no Postman

### Importar Collection

**Passo 1: Abrir Postman**

**Passo 2: Importar**
- Clique em "Import" (canto superior esquerdo)
- Selecione "File" ou "Raw text"
- Cole o conteúdo do `swagger.json`
- Clique em "Import"

**Resultado**: Todos os endpoints serão criados como uma Collection no Postman!

### Testar Endpoints

Exemplo de requisição gerada:

```
GET http://localhost:3000/api/users
Query Params:
  - page: 1
  - limit: 10
  - sort: createdAt
```

```
POST http://localhost:3000/api/users
Body (JSON):
{
  "name": "João Silva",
  "email": "joao@example.com",
  "password": "senha123",
  "role": "user"
}
```

---

## 4️⃣ Geração de Código (SDKs)

### Usando OpenAPI Generator

**Instalar:**
```bash
npm install -g @openapitools/openapi-generator-cli
```

**Gerar SDK JavaScript:**
```bash
openapi-generator-cli generate \
  -i swagger.json \
  -g javascript \
  -o ./sdk/javascript
```

**Gerar SDK Python:**
```bash
openapi-generator-cli generate \
  -i swagger.json \
  -g python \
  -o ./sdk/python
```

**Gerar SDK TypeScript:**
```bash
openapi-generator-cli generate \
  -i swagger.json \
  -g typescript-axios \
  -o ./sdk/typescript
```

**Outras linguagens suportadas:**
- Java
- C#
- PHP
- Ruby
- Go
- Kotlin
- Swift
- E muitas outras!

---

## 📝 Exemplo Completo: Projeto Express

```
meu-projeto/
├── src/
│   ├── routes/
│   │   ├── users.js          ← Arquivo usado no DocFlow
│   │   └── products.js       ← Arquivo usado no DocFlow
│   ├── controllers/
│   └── models/
├── swagger.json              ← Gerado pelo DocFlow
├── server.js                 ← Configuração do Swagger UI
└── package.json
```

**server.js completo:**

```javascript
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rotas da API
const usersRoutes = require('./src/routes/users');
const productsRoutes = require('./src/routes/products');

app.use('/api/users', usersRoutes);
app.use('/api/products', productsRoutes);

// Documentação Swagger
app.use('/api-docs', swaggerUi.serve);
app.get('/api-docs', swaggerUi.setup(swaggerDocument, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: "Minha API - Documentação"
}));

// Rota para baixar o JSON
app.get('/api-docs.json', (req, res) => {
  res.json(swaggerDocument);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📚 API Docs: http://localhost:${PORT}/api-docs`);
  console.log(`📄 JSON: http://localhost:${PORT}/api-docs.json`);
});
```

**package.json:**

```json
{
  "name": "minha-api",
  "version": "1.0.0",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "swagger-ui-express": "^5.0.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

**Executar:**
```bash
npm install
npm run dev
```

**Acessar:**
- API: http://localhost:3000/api
- Docs: http://localhost:3000/api-docs
- JSON: http://localhost:3000/api-docs.json

---

## 🎯 Exemplo: Swagger Gerado do sample-routes-1.js

O arquivo `sample-routes-1.js` gera este Swagger:

```json
{
  "openapi": "3.0.0",
  "info": {
    "title": "User Management API",
    "version": "1.0.0",
    "description": "API documentation generated automatically by DocFlow"
  },
  "servers": [
    {
      "url": "http://localhost:3000/api",
      "description": "API Server"
    }
  ],
  "paths": {
    "/users": {
      "get": {
        "summary": "Lista todos os usuários do sistema com paginação",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "required": false,
            "schema": { "type": "string" }
          },
          {
            "name": "limit",
            "in": "query",
            "required": false,
            "schema": { "type": "string" }
          },
          {
            "name": "sort",
            "in": "query",
            "required": false,
            "schema": { "type": "string" }
          }
        ],
        "responses": {
          "200": { "description": "Successful response" },
          "400": { "description": "Bad request" },
          "500": { "description": "Internal server error" }
        }
      },
      "post": {
        "summary": "Cria um novo usuário no sistema",
        "parameters": [],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "name": { "type": "string" },
                  "email": { "type": "string" },
                  "password": { "type": "string" },
                  "role": { "type": "string" }
                }
              }
            }
          }
        },
        "responses": {
          "200": { "description": "Successful response" },
          "400": { "description": "Bad request" },
          "500": { "description": "Internal server error" }
        }
      }
    },
    "/users/{id}": {
      "get": {
        "summary": "Busca um usuário específico por ID",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": { "type": "string" }
          }
        ],
        "responses": {
          "200": { "description": "Successful response" },
          "400": { "description": "Bad request" },
          "500": { "description": "Internal server error" }
        }
      },
      "put": {
        "summary": "Atualiza dados de um usuário existente",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": { "type": "string" }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "name": { "type": "string" },
                  "email": { "type": "string" },
                  "bio": { "type": "string" },
                  "avatar": { "type": "string" }
                }
              }
            }
          }
        },
        "responses": {
          "200": { "description": "Successful response" },
          "400": { "description": "Bad request" },
          "500": { "description": "Internal server error" }
        }
      },
      "delete": {
        "summary": "Remove um usuário do sistema",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": { "type": "string" }
          }
        ],
        "responses": {
          "200": { "description": "Successful response" },
          "400": { "description": "Bad request" },
          "500": { "description": "Internal server error" }
        }
      }
    },
    "/auth/login": {
      "post": {
        "summary": "Realiza autenticação do usuário",
        "parameters": [],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "email": { "type": "string" },
                  "password": { "type": "string" }
                }
              }
            }
          }
        },
        "responses": {
          "200": { "description": "Successful response" },
          "400": { "description": "Bad request" },
          "500": { "description": "Internal server error" }
        }
      }
    },
    "/auth/register": {
      "post": {
        "summary": "Registra um novo usuário",
        "parameters": [],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "name": { "type": "string" },
                  "email": { "type": "string" },
                  "password": { "type": "string" },
                  "confirmPassword": { "type": "string" }
                }
              }
            }
          }
        },
        "responses": {
          "200": { "description": "Successful response" },
          "400": { "description": "Bad request" },
          "500": { "description": "Internal server error" }
        }
      }
    },
    "/auth/profile": {
      "get": {
        "summary": "Busca perfil do usuário autenticado",
        "parameters": [],
        "responses": {
          "200": { "description": "Successful response" },
          "400": { "description": "Bad request" },
          "500": { "description": "Internal server error" }
        }
      }
    }
  }
}
```

---

## 🔥 Dicas Profissionais

### 1. Versionamento
Mantenha diferentes versões do Swagger:
```
docs/
├── swagger-v1.json
├── swagger-v2.json
└── swagger-latest.json
```

### 2. CI/CD Integration
Gere o Swagger automaticamente no pipeline:

```yaml
# .github/workflows/docs.yml
name: Generate API Docs

on:
  push:
    branches: [main]

jobs:
  docs:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Generate Swagger
        run: |
          # Use DocFlow ou script personalizado
          node generate-swagger.js
      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./docs
```

### 3. Validação
Valide o Swagger antes de commitar:

```bash
npm install -g swagger-cli

swagger-cli validate swagger.json
```

---

## 📚 Recursos Adicionais

- [Swagger UI Demo](https://petstore.swagger.io/)
- [OpenAPI Specification](https://swagger.io/specification/)
- [Swagger Editor](https://editor.swagger.io/)
- [OpenAPI Generator](https://openapi-generator.tech/)
- [Postman Learning Center](https://learning.postman.com/)

---

## ✅ Checklist de Implementação

- [ ] Gerar `swagger.json` no DocFlow
- [ ] Salvar arquivo no projeto
- [ ] Instalar `swagger-ui-express`
- [ ] Configurar rota `/api-docs`
- [ ] Testar documentação localmente
- [ ] Importar no Postman (opcional)
- [ ] Gerar SDKs (opcional)
- [ ] Configurar CI/CD (opcional)
- [ ] Documentar para o time

---

**🎉 Pronto! Sua API agora está completamente documentada!**