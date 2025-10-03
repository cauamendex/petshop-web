# 🐕 Kiba Partner Portal

Portal de gestão empresarial para parceiros do ecossistema pet (pet shops, veterinárias, clínicas e outros serviços).

## 📋 Sobre o Projeto

O Kiba Partner Portal é uma aplicação web moderna desenvolvida em React + TypeScript que permite aos parceiros do ecossistema pet gerenciar seus negócios de forma eficiente e profissional.

### 🚀 Funcionalidades Principais

- 🔐 Sistema de autenticação seguro
- 👤 Gestão de perfil empresarial
- ⏰ Configuração de horários de funcionamento
- 📊 Dashboard com métricas do negócio
- 🌐 Suporte a múltiplos idiomas (PT-BR, EN-US)
- 📱 Interface responsiva e moderna

## 🛠️ Tecnologias Utilizadas

- **Frontend**: React 18 + TypeScript + Vite
- **Estilização**: TailwindCSS + Radix UI
- **Roteamento**: React Router DOM
- **Formulários**: React Hook Form + Zod
- **Estado Global**: React Query (TanStack Query)
- **Internacionalização**: react-i18next
- **Notificações**: React Hot Toast
- **Gráficos**: Recharts

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado em sua máquina:

- **Node.js** (versão 18 ou superior) - [Download aqui](https://nodejs.org/)
- **npm** ou **yarn** (geralmente vem com o Node.js)
- **Git** - [Download aqui](https://git-scm.com/)

### ✅ Verificando as versões

```bash
# Verificar versão do Node.js
node --version

# Verificar versão do npm
npm --version

# Verificar versão do Git
git --version
```

## 🚀 Como Rodar o Projeto

### 1️⃣ Clone o repositório

```bash
git clone https://github.com/seu-usuario/kiba-web-client.git
cd kiba-web-client
```

### 2️⃣ Instale as dependências

```bash
# Usando npm
npm install

# OU usando yarn
yarn install
```

### 3️⃣ Configure as variáveis de ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```bash
# URL da API backend (ajuste conforme necessário)
VITE_API_URL=http://localhost:3000
```

### 4️⃣ Execute o projeto

```bash
# Modo desenvolvimento
npm run dev

# OU usando yarn
yarn dev
```

### 5️⃣ Acesse o aplicativo

Abra seu navegador e acesse: [http://localhost:5173](http://localhost:5173)

## 📚 Scripts Disponíveis

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera a build de produção |
| `npm run preview` | Visualiza a build de produção localmente |
| `npm run lint` | Executa o linter (ESLint) |

## 🗂️ Estrutura do Projeto

```
kiba-web-client/
├── public/                 # Arquivos estáticos
├── src/
│   ├── assets/            # Imagens e outros recursos
│   ├── components/        # Componentes reutilizáveis
│   │   └── ui/           # Componentes de UI (Radix UI)
│   ├── config/           # Configurações da aplicação
│   ├── contexts/         # Contextos React
│   ├── hooks/            # Custom hooks
│   ├── i18n/             # Internacionalização
│   │   └── locales/      # Arquivos de tradução
│   ├── lib/              # Utilitários e configurações
│   ├── pages/            # Páginas da aplicação
│   └── types/            # Definições TypeScript
├── tailwind.config.ts     # Configuração do TailwindCSS
├── vite.config.ts         # Configuração do Vite
└── package.json          # Dependências e scripts
```

## 🔧 Configuração da API

O projeto está configurado para se conectar com uma API backend. Por padrão, utiliza `http://localhost:3000`.

Para alterar a URL da API:

1. Crie/edite o arquivo `.env.local`
2. Defina a variável: `VITE_API_URL=https://sua-api.com`

## 🌐 Internacionalização

O projeto suporta múltiplos idiomas:

- 🇧🇷 Português (Brasil) - `pt-BR`
- 🇺🇸 Inglês (Estados Unidos) - `en-US`

Os arquivos de tradução estão em `src/i18n/locales/`.

## 🎨 Customização

### Cores e Tema

As cores e temas podem ser personalizados no arquivo `tailwind.config.ts`.

### Componentes UI

O projeto utiliza componentes do Radix UI com estilização customizada. Os componentes estão em `src/components/ui/`.

## 🐛 Solução de Problemas

### Erro: "Port 5173 is already in use"

```bash
# Mate o processo na porta
npx kill-port 5173

# OU especifique uma porta diferente
npm run dev -- --port 3001
```

### Erro de dependências

```bash
# Limpe o cache e reinstale
rm -rf node_modules package-lock.json
npm install
```

### Erro de TypeScript

```bash
# Execute o verificador de tipos
npx tsc --noEmit
```

## 📝 Padrões de Desenvolvimento

- 🎯 **TypeScript** para tipagem estática
- 🎨 **TailwindCSS** para estilização
- 📱 **Mobile-first** design responsivo
- 🔄 **React Query** para gerenciamento de estado do servidor
- 🧪 **Zod** para validação de schemas
- 📝 **React Hook Form** para formulários performáticos

## 🤝 Como Contribuir

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Faça commit das mudanças (`git commit -m 'Adiciona nova feature'`)
4. Faça push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 📞 Suporte

Para dúvidas ou suporte, entre em contato com a equipe de desenvolvimento.