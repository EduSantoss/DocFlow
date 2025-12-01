# 📖 Guia de Uso e Troubleshooting - DocFlow

## 🎯 Casos de Uso

### Caso 1: API de E-commerce

**Cenário**: Você tem uma API de e-commerce com rotas de produtos, usuários e pedidos.

**Passos**:
1. Configure os metadados:
   ```
   Título: E-commerce API
   Versão: 2.1.0
   URL Base: https://api.myshop.com/v2
   ```

2. Adicione os arquivos:
   - `routes/products.js`
   - `routes/users.js`
   - `routes/orders.js`

3. Clique em "Gerar Documentação"

4. Resultado esperado: Swagger completo com todos os endpoints, incluindo:
   - GET /products (com query params: page, limit, category)
   - POST /products (com body: name, price, description)
   - GET /products/:id (com path param: id)
   - E assim por diante...

---

### Caso 2: API REST com Autenticação

**Cenário**: API com endpoints protegidos e públicos.

**Exemplo de arquivo de rotas**:
```javascript
/**
 * Endpoint público - Lista produtos disponíveis
 */
router.get('/products', async (req, res) => {
  const { category, minPrice, maxPrice } = req.query;
  // ...
});

/**
 * Endpoint protegido - Cria novo produto (requer admin)
 */
router.post('/products', authMiddleware, adminMiddleware, async (req, res) => {
  const { name, price, description, stock } = req.body;
  // ...
});
```

**Resultado**: O sistema vai extrair corretamente os parâmetros de ambos os endpoints, independente dos middlewares.

---

### Caso 3: API com Rotas Encadeadas

**Cenário**: Você usa o padrão `.route()` para organizar suas rotas.

**Exemplo**:
```javascript
/**
 * CRUD completo de usuários
 */
router.route('/users/:id')
  .get(async (req, res) => {
    // Busca usuário
  })
  .put(async (req, res) => {
    const { name, email, bio } = req.body;
    // Atualiza usuário
  })
  .delete(async (req, res) => {
    // Remove usuário
  });
```

**Resultado**: O DocFlow vai identificar 3 endpoints separados:
- GET /users/{id}
- PUT /users/{id} (com body: name, email, bio)
- DELETE /users/{id}

---

## 🐛 Troubleshooting

### Problema 1: "No endpoints found in provided files"

**Causas possíveis**:
1. Arquivo não contém rotas no formato suportado
2. Sintaxe das rotas está incorreta
3. Arquivo está vazio ou corrompido

**Soluções**:
```javascript
// ❌ NÃO FUNCIONA - Formato não suportado
app.use('/users', userController);

// ✅ FUNCIONA - Formato suportado
router.get('/users', async (req, res) => {
  // ...
});

// ✅ FUNCIONA - Formato encadeado suportado
router.route('/users')
  .get(handler)
  .post(handler);
```

---

### Problema 2: Parâmetros não são detectados

**Sintomas**: O Swagger gerado não inclui query params ou body fields.

**Causa**: Formato de extração não suportado.

**Soluções**:

```javascript
// ❌ NÃO DETECTA
const page = req.query['page'];
const data = req.body['name'];

// ✅ DETECTA - Destructuring
const { page, limit, sort } = req.query;
const { name, email, password } = req.body;

// ✅ DETECTA - Dot notation
const page = req.query.page;
const name = req.body.name;

// ✅ DETECTA - Com default values
const { page = 1, limit = 10 } = req.query;
const { name, email = 'default@email.com' } = req.body;

// ✅ DETECTA - Com alias
const { page: currentPage, limit: pageSize } = req.query;
```

---

### Problema 3: Descrições dos endpoints estão genéricas

**Causa**: Falta de comentários JSDoc nos arquivos de rota.

**Solução**:

```javascript
// ❌ SEM DESCRIÇÃO - Resultado: "Endpoint documentation"
router.get('/users', async (req, res) => {
  // ...
});

// ✅ COM DESCRIÇÃO
/**
 * Lista todos os usuários do sistema com paginação e filtros
 */
router.get('/users', async (req, res) => {
  // ...
});

// ✅ DESCRIÇÃO MAIS COMPLETA (apenas a primeira linha é usada)
/**
 * Lista todos os usuários do sistema com paginação e filtros
 * 
 * @param {number} page - Número da página
 * @param {number} limit - Itens por página
 * @returns {Array} Lista de usuários
 */
router.get('/users', async (req, res) => {
  // ...
});
```

---

### Problema 4: Arquivo muito grande causa lentidão

**Sintomas**: O processing demora muito tempo.

**Causas**:
- Arquivo maior que 5MB
- Muitos endpoints no mesmo arquivo
- Regex complexas demorando muito

**Soluções**:

1. **Dividir arquivos grandes**:
```bash
# Ao invés de um arquivo gigante
routes/all-routes.js (10MB, 500 endpoints)

# Use arquivos menores
routes/users.js (1MB, 50 endpoints)
routes/products.js (1MB, 50 endpoints)
routes/orders.js (1MB, 50 endpoints)
```

2. **Limpar comentários desnecessários**:
```javascript
// Remove comentários gigantes que não são JSDoc
// e mantém apenas o essencial
```

---

### Problema 5: Path params com regex não são detectados

**Exemplo problemático**:
```javascript
// ❌ NÃO DETECTA - Regex complexo
router.get('/users/:id([0-9a-f]{24})', handler);
router.get('/posts/:slug([a-z0-9-]+)', handler);
```

**Solução**: Use path params simples
```javascript
// ✅ DETECTA
router.get('/users/:id', handler);
router.get('/posts/:slug', handler);

// A validação de formato deve ser feita no handler, não na rota
```

---

### Problema 6: Métodos HTTP em maiúsculas não são reconhecidos

**Causa**: Bug raro, mas pode acontecer.

**Solução**:
```javascript
// ❌ Evite
router.GET('/users', handler);
router.POST('/users', handler);

// ✅ Use lowercase (padrão Express)
router.get('/users', handler);
router.post('/users', handler);
```

---

## 🔍 Debugging

### Ativando Logs de Debug

Se você precisar fazer debug do sistema, adicione console.logs estratégicos:

**src/infrastructure/parsers/NodeJsRouteParser.js**
```javascript
async parseFile(file) {
  const content = await file.text();
  console.log('📄 Processing file:', file.name);
  console.log('📏 File size:', content.length, 'characters');
  
  const allEndpoints = [];
  
  for (const strategy of this.strategies) {
    const endpoints = strategy.parse(content);
    console.log('✅ Strategy found:', endpoints.length, 'endpoints');
    allEndpoints.push(...endpoints);
  }
  
  console.log('🎯 Total endpoints:', allEndpoints.length);
  return allEndpoints;
}
```

---

## 💡 Dicas e Melhores Práticas

### 1. Organização de Arquivos de Rota

```
routes/
├── api/
│   ├── v1/
│   │   ├── users.js          # Rotas de usuários
│   │   ├── products.js       # Rotas de produtos
│   │   └── orders.js         # Rotas de pedidos
│   └── v2/
│       └── ...
└── auth/
    ├── login.js              # Rota de login
    └── register.js           # Rota de registro
```

### 2. Padronização de Comentários

Use sempre JSDoc para documentar endpoints:
```javascript
/**
 * [AÇÃO] [RECURSO] [DETALHES OPCIONAIS]
 * 
 * Exemplos:
 * - Lista todos os usuários do sistema
 * - Cria um novo produto no catálogo
 * - Atualiza informações de um pedido específico
 * - Remove um usuário permanentemente
 */
```

### 3. Nomenclatura de Parâmetros

```javascript
// ✅ BOM - Nomes descritivos
const { page, limit, sortBy, filterCategory } = req.query;
const { fullName, emailAddress, password } = req.body;

// ❌ EVITE - Nomes genéricos
const { p, l, s, f } = req.query;
const { n, e, p } = req.body;
```

### 4. Estrutura de Respostas

Mantenha consistência nas respostas:
```javascript
// ✅ Padrão consistente
res.json({
  success: true,
  data: results,
  message: 'Operation completed'
});

res.status(400).json({
  success: false,
  error: 'Validation failed',
  message: 'Email already exists'
});
```

---

## 📊 Performance

### Métricas Esperadas

| Arquivo | Tamanho | Endpoints | Tempo de Processing |
|---------|---------|-----------|---------------------|
| Pequeno | < 100KB | < 20      | < 100ms            |
| Médio   | 100KB-1MB | 20-100  | 100ms-500ms        |
| Grande  | 1MB-5MB | 100-500   | 500ms-2s           |

### Otimizações

1. **Pré-processar arquivos grandes**:
   - Dividir em arquivos menores
   - Remover comentários desnecessários
   - Minificar antes de processar

2. **Usar Web Workers** (futura implementação):
   - Processing em background
   - UI não trava durante parsing

---

## 🆘 Suporte

### Reportar Bugs

Se encontrar um bug, reporte com:
1. Versão do DocFlow
2. Navegador e versão
3. Exemplo de arquivo de rota (sem dados sensíveis)
4. Comportamento esperado vs obtido
5. Screenshots se aplicável

### Exemplo de Bug Report

```markdown
**Versão**: DocFlow 1.0.0
**Navegador**: Chrome 120
**Sistema Operacional**: Windows 11

**Descrição**:
Query params com default values não estão sendo detectados.

**Arquivo de Rota**:
```javascript
router.get('/users', (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  // ...
});
```

**Resultado Obtido**:
Nenhum query param detectado no Swagger.

**Resultado Esperado**:
page e limit detectados como query params opcionais.
```

---

## 🎓 Recursos Adicionais

### Tutoriais
- [Express.js Routing Guide](https://expressjs.com/en/guide/routing.html)
- [OpenAPI 3.0 Specification](https://swagger.io/specification/)
- [Clean Architecture by Uncle Bob](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

### Ferramentas Complementares
- [Swagger Editor](https://editor.swagger.io/) - Para editar/validar o JSON gerado
- [Postman](https://www.postman.com/) - Para importar e testar os endpoints
- [Insomnia](https://insomnia.rest/) - Alternativa ao Postman

---

**💬 Precisa de ajuda? Abra uma issue no GitHub!**