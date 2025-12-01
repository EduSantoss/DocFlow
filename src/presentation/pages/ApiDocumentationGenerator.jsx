/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import { Upload, FileCode, Download, Eye, Trash2, CheckCircle, AlertCircle, Loader2, Copy, ExternalLink, Code2 } from 'lucide-react';

// ==================== IMPORTS DAS CAMADAS ====================
// Domain Layer
class Endpoint {
  constructor(method, path, description, params = [], body = [], responses = {}) {
    this.method = method.toUpperCase();
    this.path = path;
    this.description = description || 'Endpoint documentation';
    this.params = params;
    this.body = body;
    this.responses = responses;
  }
  
  acceptsBody() {
    return ['POST', 'PUT', 'PATCH'].includes(this.method);
  }
  
  getOpenApiPath() {
    return this.path.replace(/:(\w+)/g, '{$1}');
  }
}

class ApiDocumentation {
  constructor(title, version, baseUrl) {
    this.title = title;
    this.version = version;
    this.baseUrl = baseUrl;
    this.endpoints = [];
  }
  
  addEndpoint(endpoint) {
    this.endpoints.push(endpoint);
  }
  
  getEndpointsByPath() {
    return this.endpoints.reduce((acc, endpoint) => {
      const path = endpoint.getOpenApiPath();
      if (!acc[path]) acc[path] = [];
      acc[path].push(endpoint);
      return acc;
    }, {});
  }
  
  getTotalEndpoints() {
    return this.endpoints.length;
  }
}

// Infrastructure Layer - Parser Strategies
class SimpleRouteStrategy {
  parse(content) {
    const endpoints = [];
    const pattern = /(router|app)\.(get|post|put|patch|delete|options)\s*\(\s*['"`]([^'"`]+)['"`]/gi;
    
    let match;
    while ((match = pattern.exec(content)) !== null) {
      const method = match[2];
      const path = match[3];
      const description = this.extractDescription(content, match.index);
      const functionBody = this.extractFunctionBody(content, match.index);
      
      endpoints.push(new Endpoint(
        method, path, description,
        this.extractParams(path, functionBody),
        this.extractBody(functionBody),
        this.generateDefaultResponses()
      ));
    }
    return endpoints;
  }
  
  extractDescription(content, matchIndex) {
    const beforeMatch = content.substring(Math.max(0, matchIndex - 500), matchIndex);
    const commentMatch = beforeMatch.match(/\/\*\*\s*([\s\S]+?)\s*\*\/(?=\s*[^*/]*$)/);
    if (commentMatch) {
      const cleanDoc = commentMatch[1].replace(/^\s*\* ?/gm, '').trim();
      return cleanDoc.split('\n').filter(line => line.trim().length > 0)[0] || 'Endpoint documentation';
    }
    return 'Endpoint documentation';
  }
  
  extractFunctionBody(content, matchIndex) {
    const area = content.substring(matchIndex, matchIndex + 400);
    const match = area.match(/\((?:\w+)\s*,\s*(?:\w+)\)\s*=>\s*\{([\s\S]+?)\}/);
    return match ? match[1] : '';
  }
  
  extractParams(path, functionBody) {
    const params = [];
    const pathParams = path.match(/:(\w+)/g);
    if (pathParams) {
      pathParams.forEach(param => {
        params.push({ name: param.substring(1), in: 'path', required: true, type: 'string' });
      });
    }
    
    const destructMatch = functionBody.match(/(?:const|let|var)\s+\{\s*([\w\s,:=]+)\s*\}\s*=\s*req\.query/);
    if (destructMatch) {
      const vars = destructMatch[1].split(',').map(v => v.trim().split(':')[0].trim().split('=')[0].trim()).filter(Boolean);
      vars.forEach(v => params.push({ name: v, in: 'query', required: false, type: 'string' }));
    }
    
    return params;
  }
  
  extractBody(functionBody) {
    const bodyFields = new Set();
    const destructMatch = functionBody.match(/(?:const|let|var)\s+\{\s*([\w\s,:=]+)\s*\}\s*=\s*req\.body/);
    if (destructMatch) {
      const vars = destructMatch[1].split(',').map(v => v.trim().split(':')[0].trim().split('=')[0].trim()).filter(Boolean);
      vars.forEach(v => bodyFields.add(v));
    }
    
    const dotMatches = functionBody.match(/req\.body\.(\w+)/g);
    if (dotMatches) {
      dotMatches.forEach(match => bodyFields.add(match.split('.')[2]));
    }
    
    return Array.from(bodyFields).map(field => ({ name: field, type: 'string' }));
  }
  
  generateDefaultResponses() {
    return {
      '200': { description: 'Successful response' },
      '400': { description: 'Bad request' },
      '500': { description: 'Internal server error' }
    };
  }
}

class ChainedRouteStrategy {
  parse(content) {
    const endpoints = [];
    const routePattern = /\.route\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/gi;
    const verbPattern = /\.(get|post|put|patch|delete|options)\s*\((.*?)\)/gi;
    
    let routeMatch;
    while ((routeMatch = routePattern.exec(content)) !== null) {
      const path = routeMatch[1];
      const description = this.extractDescription(content, routeMatch.index);
      const chainArea = content.substring(routeMatch.index + routeMatch[0].length, routeMatch.index + routeMatch[0].length + 300);
      
      verbPattern.lastIndex = 0;
      let verbMatch;
      while ((verbMatch = verbPattern.exec(chainArea)) !== null) {
        const method = verbMatch[1];
        const callbackText = verbMatch[2];
        const functionBody = this.extractFunctionBody(callbackText);
        
        endpoints.push(new Endpoint(
          method, path, description,
          this.extractParams(path, functionBody),
          this.extractBody(functionBody),
          this.generateDefaultResponses()
        ));
      }
    }
    return endpoints;
  }
  
  extractDescription(content, matchIndex) {
    const beforeMatch = content.substring(Math.max(0, matchIndex - 500), matchIndex);
    const commentMatch = beforeMatch.match(/\/\*\*\s*([\s\S]+?)\s*\*\/(?=\s*[^*/]*$)/);
    if (commentMatch) {
      const cleanDoc = commentMatch[1].replace(/^\s*\* ?/gm, '').trim();
      return cleanDoc.split('\n').filter(line => line.trim().length > 0)[0] || 'Endpoint documentation';
    }
    return 'Endpoint documentation';
  }
  
  extractFunctionBody(callbackText) {
    const match = callbackText.match(/\((?:\w+)\s*,\s*(?:\w+)\)\s*=>\s*\{([\s\S]*?)\}/);
    return match ? match[1] : '';
  }
  
  extractParams(path, functionBody) {
    const params = [];
    const pathParams = path.match(/:(\w+)/g);
    if (pathParams) {
      pathParams.forEach(param => params.push({ name: param.substring(1), in: 'path', required: true, type: 'string' }));
    }
    return params;
  }
  
  extractBody(functionBody) {
    const bodyFields = new Set();
    const destructMatch = functionBody.match(/(?:const|let|var)\s+\{\s*([\w\s,:=]+)\s*\}\s*=\s*req\.body/);
    if (destructMatch) {
      const vars = destructMatch[1].split(',').map(v => v.trim().split(':')[0].trim().split('=')[0].trim()).filter(Boolean);
      vars.forEach(v => bodyFields.add(v));
    }
    return Array.from(bodyFields).map(field => ({ name: field, type: 'string' }));
  }
  
  generateDefaultResponses() {
    return {
      '200': { description: 'Successful response' },
      '400': { description: 'Bad request' },
      '500': { description: 'Internal server error' }
    };
  }
}

class NodeJsRouteParser {
  constructor() {
    this.strategies = [new SimpleRouteStrategy(), new ChainedRouteStrategy()];
  }
  
  async parseFile(file) {
    const content = await file.text();
    const allEndpoints = [];
    for (const strategy of this.strategies) {
      allEndpoints.push(...strategy.parse(content));
    }
    return allEndpoints;
  }
}

class SwaggerGenerator {
  generate(documentation) {
    const swagger = {
      openapi: '3.0.0',
      info: {
        title: documentation.title,
        version: documentation.version,
        description: 'API documentation generated automatically by DocFlow'
      },
      servers: [{ url: documentation.baseUrl, description: 'API Server' }],
      paths: {}
    };
    
    const endpointsByPath = documentation.getEndpointsByPath();
    Object.entries(endpointsByPath).forEach(([path, endpoints]) => {
      swagger.paths[path] = {};
      endpoints.forEach(endpoint => {
        const method = endpoint.method.toLowerCase();
        swagger.paths[path][method] = {
          summary: endpoint.description,
          parameters: endpoint.params.map(p => ({
            name: p.name, in: p.in, required: p.required,
            schema: { type: p.type }
          })),
          responses: endpoint.responses
        };
        
        if (endpoint.acceptsBody() && endpoint.body.length > 0) {
          const properties = {};
          endpoint.body.forEach(field => { properties[field.name] = { type: field.type }; });
          swagger.paths[path][method].requestBody = {
            required: true,
            content: { 'application/json': { schema: { type: 'object', properties } } }
          };
        }
      });
    });
    
    return swagger;
  }
}

class GenerateDocumentationUseCase {
  constructor(parser, generator) {
    this.parser = parser;
    this.generator = generator;
  }
  
  async execute(files, metadata) {
    const allEndpoints = [];
    for (const file of files) {
      const endpoints = await this.parser.parseFile(file);
      allEndpoints.push(...endpoints);
    }
    
    const documentation = new ApiDocumentation(metadata.title, metadata.version, metadata.baseUrl);
    allEndpoints.forEach(ep => documentation.addEndpoint(ep));
    
    return { swagger: this.generator.generate(documentation), endpoints: allEndpoints };
  }
}

// ==================== PRESENTATION LAYER ====================

function useDocumentationGenerator() {
  const [files, setFiles] = useState([]);
  const [metadata, setMetadata] = useState({
    title: 'Minha API',
    version: '1.0.0',
    baseUrl: 'http://localhost:3000/api'
  });
  const [swagger, setSwagger] = useState(null);
  const [endpoints, setEndpoints] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('endpoints');
  
  const parser = new NodeJsRouteParser();
  const generator = new SwaggerGenerator();
  const useCase = new GenerateDocumentationUseCase(parser, generator);
  
  const generateDocumentation = async () => {
    if (files.length === 0) {
      setError('Por favor, adicione pelo menos um arquivo de rotas');
      return;
    }
    
    setProcessing(true);
    setError(null);
    
    try {
      const result = await useCase.execute(files, metadata);
      setSwagger(result.swagger);
      setEndpoints(result.endpoints);
      setActiveTab('endpoints');
    } catch (err) {
      setError('Erro ao gerar documentação: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };
  
  return {
    files, setFiles,
    metadata, setMetadata,
    swagger, endpoints,
    processing, error, setError,
    activeTab, setActiveTab,
    generateDocumentation
  };
}

function Header() {
  return (
    <div className="text-center mb-8">
      <h1 className="text-4xl font-bold text-white mb-2 flex items-center justify-center gap-3">
        <FileCode className="text-purple-400" size={40} />
        DocFlow - API Documentation Generator
      </h1>
      <p className="text-purple-200">Gere documentação Swagger/OpenAPI 3.0 automática para suas APIs Node.js</p>
    </div>
  );
}

function MetadataForm({ metadata, onChange }) {
  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
      <h2 className="text-xl font-semibold text-white mb-4">Configuração da API</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-purple-200 mb-2">Título da API</label>
          <input
            type="text"
            value={metadata.title}
            onChange={(e) => onChange({ ...metadata, title: e.target.value })}
            className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="My Awesome API"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-purple-200 mb-2">Versão</label>
          <input
            type="text"
            value={metadata.version}
            onChange={(e) => onChange({ ...metadata, version: e.target.value })}
            className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="1.0.0"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-purple-200 mb-2">URL Base</label>
          <input
            type="text"
            value={metadata.baseUrl}
            onChange={(e) => onChange({ ...metadata, baseUrl: e.target.value })}
            className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="http://localhost:3000/api"
          />
        </div>
      </div>
    </div>
  );
}

function FileUploader({ files, onFilesChange, onGenerate, processing }) {
  const handleFileUpload = (e) => {
    const uploadedFiles = Array.from(e.target.files);
    onFilesChange([...files, ...uploadedFiles]);
  };
  
  const removeFile = (index) => {
    onFilesChange(files.filter((_, i) => i !== index));
  };
  
  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
      <h2 className="text-xl font-semibold text-white mb-4">Arquivos de Rotas</h2>
      
      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-purple-400 rounded-lg cursor-pointer hover:bg-white/5 transition-colors">
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <Upload className="text-purple-400 mb-2" size={32} />
          <p className="text-sm text-purple-200">
            <span className="font-semibold">Clique para adicionar</span> ou arraste arquivos
          </p>
          <p className="text-xs text-purple-300 mt-1">.js, .ts (Express/Node.js routes)</p>
        </div>
        <input type="file" multiple accept=".js,.ts" onChange={handleFileUpload} className="hidden" />
      </label>
      
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((file, index) => (
            <div key={index} className="flex items-center justify-between bg-white/5 p-3 rounded-lg">
              <div className="flex items-center gap-2">
                <FileCode size={20} className="text-purple-400" />
                <span className="text-sm text-white truncate max-w-xs">{file.name}</span>
              </div>
              <button onClick={() => removeFile(index)} className="text-red-400 hover:text-red-300 transition-colors">
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
      
      <button
        onClick={onGenerate}
        disabled={processing || files.length === 0}
        className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {processing ? (
          <>
            <Loader2 className="animate-spin" size={20} />
            Processando...
          </>
        ) : (
          <>
            <CheckCircle size={20} />
            Gerar Documentação
          </>
        )}
      </button>
    </div>
  );
}

function EndpointsList({ endpoints }) {
  const methodColors = {
    GET: 'bg-blue-500',
    POST: 'bg-green-500',
    PUT: 'bg-yellow-500',
    PATCH: 'bg-orange-500',
    DELETE: 'bg-red-500'
  };
  
  return (
    <div className="space-y-4">
      {endpoints.map((endpoint, index) => (
        <div key={index} className="bg-white/5 rounded-lg p-4 border border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <span className={`${methodColors[endpoint.method]} text-white text-xs font-bold px-3 py-1 rounded`}>
              {endpoint.method}
            </span>
            <code className="text-purple-300 text-sm">{endpoint.path}</code>
          </div>
          
          <p className="text-white text-sm mb-3">{endpoint.description}</p>
          
          {endpoint.params.length > 0 && (
            <div className="mb-2">
              <h4 className="text-purple-300 text-xs font-semibold mb-2">Parâmetros:</h4>
              <div className="space-y-1">
                {endpoint.params.map((param, i) => (
                  <div key={i} className="text-xs text-purple-200 flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded ${param.in === 'path' ? 'bg-blue-600' : 'bg-green-600'} text-white`}>
                      {param.in}
                    </span>
                    <code className="text-purple-300">{param.name}</code>
                    <span className="text-gray-400">({param.type})</span>
                    {param.required && <span className="text-red-400">*</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {endpoint.body.length > 0 && (
            <div>
              <h4 className="text-purple-300 text-xs font-semibold mb-2">Body:</h4>
              <div className="space-y-1">
                {endpoint.body.map((field, i) => (
                  <div key={i} className="text-xs text-purple-200 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-purple-600 text-white">body</span>
                    <code className="text-purple-300">{field.name}</code>
                    <span className="text-gray-400">({field.type})</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function PreviewPanel({ swagger, endpoints, activeTab, onTabChange, onDownload, onCopyJson, onOpenSwaggerEditor }) {
  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-white">Documentação Gerada</h2>
        {swagger && (
          <div className="flex gap-2">
            <button
              onClick={onCopyJson}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg transition-colors text-sm"
              title="Copiar JSON"
            >
              <Copy size={16} />
              Copiar
            </button>
            <button
              onClick={onOpenSwaggerEditor}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg transition-colors text-sm"
              title="Abrir no Swagger Editor"
            >
              <ExternalLink size={16} />
              Editor
            </button>
            <button
              onClick={onDownload}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg transition-colors text-sm"
            >
              <Download size={16} />
              Download
            </button>
          </div>
        )}
      </div>
      
      {!swagger ? (
        <div className="flex flex-col items-center justify-center h-96 text-purple-300">
          <Eye size={48} className="mb-4 opacity-50" />
          <p>Adicione arquivos e gere a documentação</p>
        </div>
      ) : (
        <>
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => onTabChange('endpoints')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'endpoints'
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/5 text-purple-300 hover:bg-white/10'
              }`}
            >
              <Code2 size={16} className="inline mr-2" />
              Endpoints ({endpoints.length})
            </button>
            <button
              onClick={() => onTabChange('json')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'json'
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/5 text-purple-300 hover:bg-white/10'
              }`}
            >
              <FileCode size={16} className="inline mr-2" />
              JSON
            </button>
          </div>
          
          <div className="bg-slate-950 rounded-lg p-4 h-96 overflow-auto">
            {activeTab === 'endpoints' ? (
              <EndpointsList endpoints={endpoints} />
            ) : (
              <pre className="text-xs text-green-400 font-mono">{JSON.stringify(swagger, null, 2)}</pre>
            )}
          </div>
          
          <div className="mt-4 p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
            <div className="flex items-start gap-2">
              <CheckCircle size={20} className="text-green-400 mt-0.5" />
              <div>
                <h3 className="text-green-400 font-semibold mb-1">Documentação Gerada!</h3>
                <p className="text-green-200 text-sm">
                  {Object.keys(swagger.paths).length} paths • {endpoints.length} endpoints encontrados
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function UsageGuidePanel() {
  return (
    <div className="mt-6 bg-blue-900/20 border border-blue-500/30 rounded-xl p-6">
      <div className="flex items-start gap-3">
        <AlertCircle size={24} className="text-blue-400 mt-0.5 flex-shrink-0" />
        <div>
          <h3 className="text-blue-400 font-semibold mb-2">Como usar o Swagger gerado:</h3>
          <ul className="text-blue-200 text-sm space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-blue-400 font-bold">1.</span>
              <span><strong>Swagger UI:</strong> Use o JSON no Swagger UI para visualização interativa (faça upload em <a href="https://editor.swagger.io" target="_blank" rel="noopener" className="underline">editor.swagger.io</a>)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-400 font-bold">2.</span>
              <span><strong>Backend:</strong> Salve como <code className="bg-blue-900/40 px-1 rounded">swagger.json</code> e sirva via <code className="bg-blue-900/40 px-1 rounded">swagger-ui-express</code></span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-400 font-bold">3.</span>
              <span><strong>Postman:</strong> Importe o JSON no Postman (File → Import) para testar endpoints</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-400 font-bold">4.</span>
              <span><strong>Geração de Código:</strong> Use geradores OpenAPI para criar SDKs em várias linguagens</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function ApiDocumentationGenerator() {
  const {
    files, setFiles,
    metadata, setMetadata,
    swagger, endpoints,
    processing, error, setError,
    activeTab, setActiveTab,
    generateDocumentation
  } = useDocumentationGenerator();
  
  const downloadSwagger = () => {
    const blob = new Blob([JSON.stringify(swagger, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'swagger.json';
    a.click();
    URL.revokeObjectURL(url);
  };
  
  const copyJsonToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(swagger, null, 2));
      alert('JSON copiado para a área de transferência!');
    } catch (err) {
      alert('Erro ao copiar JSON');
    }
  };
  
  const openSwaggerEditor = () => {
    const swaggerUrl = `https://editor.swagger.io/?url=data:application/json,${encodeURIComponent(JSON.stringify(swagger))}`;
    window.open(swaggerUrl, '_blank');
  };
  
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        <Header />
        
        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-500/30 rounded-lg flex items-center gap-2">
            <AlertCircle size={20} className="text-red-400" />
            <p className="text-red-400">{error}</p>
          </div>
        )}
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <MetadataForm metadata={metadata} onChange={setMetadata} />
            <FileUploader
              files={files}
              onFilesChange={setFiles}
              onGenerate={generateDocumentation}
              processing={processing}
            />
          </div>
          
          <PreviewPanel
            swagger={swagger}
            endpoints={endpoints}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onDownload={downloadSwagger}
            onCopyJson={copyJsonToClipboard}
            onOpenSwaggerEditor={openSwaggerEditor}
          />
        </div>
        
        <UsageGuidePanel />
      </div>
    </div>
  );
}