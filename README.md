# 📚 DocFlow - Gerador Automático de Documentação Swagger

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![React](https://img.shields.io/badge/React-19.2.0-61dafb)
![Vite](https://img.shields.io/badge/Vite-7.2.4-646cff)

**DocFlow** é uma ferramenta moderna e intuitiva para gerar documentação Swagger/OpenAPI 3.0 automaticamente a partir de arquivos de rotas Node.js/Express. Construído com arquitetura limpa, segue princípios de Clean Architecture e Hexagonal Architecture para máxima manutenibilidade e escalabilidade.

---

## 🎯 Características Principais

### Funcionalidades
- ✅ **Geração Automática**: Analisa arquivos `.js` e `.ts` e extrai endpoints automaticamente
- 🔍 **Parser Inteligente**: Identifica rotas simples e encadeadas (`.route().get().post()`)
- 📝 **Extração Completa**: Captura path params, query params, body fields e JSDoc comments
- 🎨 **Interface Moderna**: Design responsivo com Tailwind CSS e glassmorphism
- 💾 **Export JSON**: Baixe a documentação Swagger em formato JSON padrão
- 🔒 **Validação de Segurança**: Sanitização de inputs e validação de arquivos

### Suporte a Padrões de Rota
```javascript
// ✅ Rotas Simples
router.get('/users/:id', handler);
app.post('/users', handler);

// ✅ Rotas Encadeadas
router.route('/products/:id')
  .get(getProduct)
  .put(updateProduct)
  .delete(deleteProduct);

// ✅ Extração de Parâmetros
// Path params: /users/:id/:name
// Query params: req.query.page, const { limit, sort } = req.query
// Body fields: req.body.email, const { name, age } = req.body
```

---

## 🏗️ Arquitetura

O projeto segue **Clean Architecture** e **Hexagonal Architecture** (Ports & Adapters):

```
┌─────────────────────────────────────────┐
│      PRESENTATION LAYER (UI)            │
│  ┌───────────────────────────────────┐  │
│  │  React Components & Hooks         │  │
│  └───────────────────────────────────┘  │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│      APPLICATION LAYER                  │
│  ┌───────────────────────────────────┐  │
│  │  Use Cases                        │  │
│  │  Ports (Interfaces)               │  │
│  └───────────────────────────────────┘  │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│      INFRASTRUCTURE LAYER               │
│  ┌───────────────────────────────────┐  │
│  │  Adapters (Parsers & Generators)  │  │
│  │  External Services                │  │
│  └───────────────────────────────────┘  │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│      DOMAIN LAYER                       │
│  ┌───────────────────────────────────┐  │
│  │  Entities & Value Objects         │  │
│  │  Business Rules                   │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### Camadas

#### 1. **Domain Layer** (Núcleo de Negócio)
- `Endpoint.js`: Entidade que representa um endpoint de API
- `ApiDocumentation.js`: Agregado raiz contendo toda a documentação
- `HttpMethod.js`: Value Object para métodos HTTP válidos

#### 2. **Application Layer** (Casos de Uso)
- `GenerateDocumentationUseCase.js`: Orquestra a geração de documentação
- `IRouteParser.js`: Port para implementações de parsers
- `IDocumentationGenerator.js`: Port para geradores de documentação

#### 3. **Infrastructure Layer** (Adaptadores)
- `NodeJsRouteParser.js`: Adapter que implementa parsing de rotas Node.js
- `SwaggerGenerator.js`: Adapter que gera documentação OpenAPI 3.0
- **Strategy Pattern**: Estratégias separadas para diferentes tipos de rota

#### 4. **Presentation Layer** (Interface)
- Componentes React isolados e reutilizáveis
- Custom hooks para lógica de estado
- Separação clara entre lógica e apresentação

---

## 🌐 Hospedagem e Deploy — **Vercel**

O **DocFlow** pode ser acessado facilmente através de uma implantação no **Vercel**, permitindo visualização instantânea do projeto sem necessidade de instalação local.

### 🔗 Acesse a versão online
> Clique no link abaixo para testar a aplicação imediatamente:

*([DocFlow](https://doc-flow-ebon.vercel.app/))*

### 🚀 Deploy no Vercel

Você pode publicar sua própria versão do DocFlow em poucos minutos:

```bash
# Instale a CLI do Vercel (caso não tenha)
npm i -g vercel

# Faça login
vercel login

# Faça deploy do projeto
vercel deploy
```
Qualquer push na branch principal atualiza o deploy automaticamente.
---

## 🚀 Instalação e Uso

### Pré-requisitos
- Node.js >= 18.x
- npm ou yarn

### Instalação

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/docflow.git
cd docflow

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

O aplicativo estará disponível em `http://localhost:5173`

### Build para Produção

```bash
npm run build
npm run preview
```

---

## 📖 Como Usar

### Passo 1: Configure os Metadados
Preencha as informações básicas da sua API:
- **Título**: Nome da sua API
- **Versão**: Versão semântica (ex: 1.0.0)
- **URL Base**: URL do servidor (ex: http://localhost:3000/api)

### Passo 2: Adicione Arquivos de Rotas
Clique ou arraste arquivos `.js` ou `.ts` contendo suas rotas Express/Node.js.

**Exemplo de arquivo de rota válido:**
```javascript
/**
 * Lista todos os usuários do sistema
 */
router.get('/users', async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  // ...
});

/**
 * Cria um novo usuário
 */
router.post('/users', async (req, res) => {
  const { name, email, password } = req.body;
  // ...
});
```

### Passo 3: Gere a Documentação
Clique em "Gerar Documentação" e veja o resultado em tempo real.

### Passo 4: Baixe o Swagger
Clique em "Download JSON" para obter o arquivo `swagger.json` pronto para uso.

---

## 🧪 Arquivos de Teste

O projeto inclui dois arquivos de exemplo em `/tests`:

- `sample-routes-1.js`: Rotas de usuários e autenticação
- `sample-routes-2.js`: Rotas de produtos e pedidos

Use-os para testar o funcionamento do sistema.

---

## 🔒 Segurança

### Validações Implementadas
- ✅ Sanitização de inputs do usuário
- ✅ Validação de tipos de arquivo (apenas .js e .ts)
- ✅ Limitação de tamanho de arquivo (5MB por arquivo)
- ✅ Prevenção de XSS em nomes de arquivos
- ✅ Validação de URLs na configuração

### Boas Práticas
```javascript
// ❌ Evite
const userInput = req.body.name; // Sem validação

// ✅ Faça
const userInput = sanitizeInput(req.body.name);
if (!isValidString(userInput)) {
  throw new ValidationError('Invalid input');
}
```

---

## 🎨 Personalização

### Modificar o Parser
Para adicionar suporte a novos frameworks:

1. Implemente a interface `IRouteParser`:
```javascript
class FastifyRouteParser {
  async parseFile(file) {
    // Sua implementação
  }
}
```

2. Injete no use case:
```javascript
const parser = new FastifyRouteParser();
const useCase = new GenerateDocumentationUseCase(parser, generator);
```

### Adicionar Novos Geradores
Para exportar em outros formatos (Postman, Insomnia):

1. Implemente `IDocumentationGenerator`:
```javascript
class PostmanGenerator {
  generate(documentation) {
    // Retorne formato Postman Collection
  }
}
```

---

## 📁 Estrutura de Arquivos

```
src/
├── domain/                 # Lógica de negócio pura
│   ├── entities/          # Objetos de domínio
│   └── value-objects/     # Valores imutáveis
├── application/           # Casos de uso
│   ├── use-cases/        # Orquestradores
│   └── ports/            # Interfaces/Contratos
├── infrastructure/        # Implementações concretas
│   ├── parsers/          # Adaptadores de parsing
│   └── generators/       # Adaptadores de geração
├── presentation/          # Camada de UI
│   ├── components/       # Componentes React
│   ├── hooks/           # Custom hooks
│   └── pages/           # Páginas principais
└── shared/               # Código compartilhado
    ├── constants/       # Constantes globais
    ├── utils/          # Funções utilitárias
    └── errors/         # Classes de erro customizadas
```

---

## 🛠️ Tecnologias Utilizadas

### Frontend
- **React 19.2.0**: Biblioteca UI
- **Vite 7.2.4**: Build tool moderno
- **Tailwind CSS 4.1.17**: Framework CSS utilitário
- **Lucide React 0.555.0**: Ícones modernos

### Arquitetura
- **Clean Architecture**: Separação de responsabilidades
- **Hexagonal Architecture**: Ports & Adapters
- **Strategy Pattern**: Múltiplas estratégias de parsing
- **Dependency Injection**: Inversão de controle

### Desenvolvimento
- **ESLint**: Linting de código
- **PostCSS**: Processamento de CSS
- **Autoprefixer**: Compatibilidade de CSS

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor:

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add: nova feature incrível'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

### Guia de Estilo
- Use ESLint para formatação
- Siga os princípios SOLID
- Adicione testes para novas funcionalidades
- Documente funções complexas com JSDoc

---

## 📝 Roadmap

### Versão 1.1.0
- [ ] Suporte a TypeScript decorators
- [ ] Detecção automática de tipos (Zod, Joi)
- [ ] Preview interativo do Swagger UI
- [ ] Exportação para Postman Collection

### Versão 2.0.0
- [ ] Suporte a múltiplos frameworks (Fastify, Koa)
- [ ] Integração com CI/CD
- [ ] Versionamento de documentação
- [ ] Geração de código de cliente (SDKs)

---

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

## 👥 Autores

- **Eduardo Santos** - *Desenvolvimento Inicial* - [@EduSantoss](https://github.com/EduSantoss)

---

## 🙏 Agradecimentos

- Comunidade React
- Contribuidores do projeto Swagger/OpenAPI
- Todos que forneceram feedback e sugestões

---

## 📞 Suporte

Encontrou um bug ou tem uma sugestão?
- Abra uma [Issue](https://github.com/EduSantoss/DocFlow/issues)

---

**Feito com ❤️ e Clean Architecture**