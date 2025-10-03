# Sistema de Autenticação Unificado - Kiba Web Client

## Nova Página de Autenticação

A nova página de autenticação (`/auth`) unifica todos os tipos de login e registro em uma única interface moderna e responsiva, totalmente alinhada com o design system da aplicação Kiba.

## Rotas Disponíveis

### Rota Principal
- `/auth` - Página de autenticação unificada (padrão: login de negócio)

### Rotas com Tabs Específicas
- `/auth?tab=business-login` - Login de negócio
- `/auth?tab=business-register` - Registro de negócio
- `/auth?tab=staff-login` - Login de funcionário

### Rotas Legacy (redirecionam para /auth)
- `/login` → `/auth` (tab: business-login)
- `/signup` → `/auth` (tab: business-register)
- `/staff-login` → `/auth` (tab: staff-login)

### Rotas Independentes
- `/forgot-password` - Recuperação de senha
- `/reset-password/:token` - Redefinição de senha
- `/accept-invite/:token` - Aceitar convite de funcionário

## Design System Integrado

### 🎨 **Cores e Temas**
- **Variáveis CSS**: Usa `--primary`, `--background`, `--foreground`, `--muted` etc.
- **Modo escuro**: Suporte completo com variáveis CSS automáticas
- **Consistência**: Mesmas cores da aplicação principal

### 🧩 **Componentes**
- **Cards**: Usa `card-mobile` para responsividade consistente
- **Botões**: Classe `btn-mobile` com altura padrão de 44px
- **Inputs**: Altura consistente `h-11` e ícones `text-muted-foreground`
- **Labels**: Tipografia `text-sm font-medium` padronizada

### 📐 **Layout e Espaçamento**
- **Hero Section**: Fundo `bg-primary` com `text-primary-foreground`
- **Formulários**: Fundo `bg-muted/30` para contraste sutil
- **Grid responsivo**: `grid-cols-1 sm:grid-cols-2` para mobile-first
- **Espaçamento**: Segue padrões `space-y-4` e `gap-4`

## Características da Interface

### Hero Section Redesenhada
- **Fundo**: Cor primária da aplicação com gradiente sutil
- **Ícones**: Shield, Zap e Building2 para modernidade
- **Depoimento**: Sistema de 5 estrelas com feedback real
- **Elementos decorativos**: Círculos suaves com blur

### Formulários Consistentes
- **Altura padrão**: Inputs com `h-11` (44px) para toque móvel
- **Ícones**: `text-muted-foreground` com hover `text-foreground`
- **Estados**: Loading com spinner usando cores primárias
- **Validação**: Feedback visual consistente com toast

### Responsividade Mobile-First
- **Breakpoints**: `sm:`, `lg:`, `xl:` seguindo padrão da app
- **Touch targets**: Mínimo 44px para acessibilidade
- **Grid adaptativo**: 1 coluna no mobile, 2 no desktop
- **Typography**: Escala responsiva automática

## Tipos de Autenticação

### 1. Login de Negócio
- Email e senha com validação
- Link para recuperação (cor primária)
- Botão com `bg-primary hover:bg-primary/90`
- Estados de loading consistentes

### 2. Registro de Negócio
- Formulário em grid responsivo
- Select de tipo de negócio estilizado
- Validação de senhas em tempo real
- Mesma paleta de cores

### 3. Login de Funcionário
- Interface simplificada
- Card informativo com `bg-muted`
- Borda esquerda com `border-primary`
- Redirecionamento baseado no role

## Navegação e Estados

### Pós-Login
- **Negócios**: Redirecionamento para `/dashboard`
- **Funcionários**: `/driver-dashboard` ou `/staff-dashboard`
- **Tokens**: Salvos corretamente no localStorage

### Estados de Loading
- **Spinner**: Cores primárias com `border-primary-foreground`
- **Tamanho**: `h-4 w-4` para consistência
- **Animação**: `animate-spin` padrão do Tailwind

### Feedback Visual
- **Toast**: Integrado com react-hot-toast
- **Cores**: Success (verde), Error (vermelho) da paleta
- **Posição**: Top-right consistente

## Acessibilidade e UX

### Mobile-First
- **Touch targets**: Mínimo 44px conforme WCAG
- **Font-size**: 16px nos inputs (evita zoom no iOS)
- **Viewport**: Sem scroll horizontal

### Navegação por Teclado
- **Focus states**: Outline com `ring` colors
- **Tab order**: Lógica e intuitiva
- **Labels**: Associados corretamente aos inputs

### Modo Escuro
- **Automático**: Segue preferência do sistema
- **Variáveis**: CSS custom properties
- **Contraste**: Mantém legibilidade

## Compatibilidade Total

- ✅ **Design System**: 100% alinhado com a aplicação
- ✅ **Componentes**: Reutiliza classes CSS existentes
- ✅ **Responsividade**: Mobile-first como resto da app
- ✅ **Acessibilidade**: Padrões WCAG mantidos
- ✅ **Performance**: Mesmo bundle, sem overhead
- ✅ **Manutenibilidade**: Usa variáveis CSS centralizadas

## Benefícios da Integração

### Para Desenvolvedores
- **Consistência**: Mesmas classes e padrões
- **Manutenção**: Mudanças no design system se propagam
- **Performance**: Reutiliza CSS existente
- **Debugging**: Ferramentas familiares

### Para Usuários
- **Familiaridade**: Interface coerente com o resto da app
- **Confiança**: Visual profissional e polido
- **Acessibilidade**: Padrões consistentes
- **Performance**: Carregamento otimizado

A nova página de autenticação agora é uma extensão natural da aplicação Kiba, mantendo total coerência visual e funcional! 🚀 