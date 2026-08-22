# 🛠️ Suporte Técnico Integrado - Portal de Gestão e Atendimento

<div align="center">

![Status do Projeto](https://img.shields.io/badge/Status-Conclu%C3%ADdo-brightgreen?style=for-the-badge)
![Versão](https://img.shields.io/badge/Versão-2.0.0-blue?style=for-the-badge)
![Licença](https://img.shields.io/badge/Licença-MIT-green?style=for-the-badge)
![Deploy](https://img.shields.io/badge/Deploy-Vercel-black?style=for-the-badge&logo=vercel)
![Banco](https://img.shields.io/badge/Database-Supabase-3ECF8E?style=for-the-badge&logo=supabase)

**Sistema corporativo Full-Stack para centralização de chamados técnicos de TI, Infraestrutura, Elétrica, Segurança e Telecomunicações.**

[Visão Geral](#-visão-geral) • [Arquitetura](#-arquitetura--tecnologias) • [Perfis & Permissões](#-controle-de-acesso-rbac) • [Instalação Local](#-execução-local) • [Publicação no GitHub](#-publicação-no-github) • [Deploy na Vercel](#-deploy-na-vercel)

</div>

---

## 📋 Visão Geral

O **Suporte Técnico Integrado** é uma aplicação web de alto desempenho, responsiva (*Mobile-First*) e construída com princípios de *Clean Code*. O sistema proporciona uma experiência fluida para abertura, triagem, atendimento e auditoria de solicitações técnicas, com sincronização em tempo real via **Supabase**.

### 🌟 Destaques do Projeto:
- **Design System Stitch**: Interface moderna em tons escuros e azuis corporativos (`#091426`, `#1e293b`, `#d0e1fb`), tipografia `Inter` e ícones `Material Symbols`.
- **RBAC Integrado**: Controle rigoroso de permissões para Administradores, Técnicos e Clientes.
- **Upload Local de Imagens**: Escolha de foto de perfil e logotipo direto do computador com pré-visualização instantânea e compressão automática via HTML5 Canvas.
- **Busca e Filtros Dinâmicos**: Pesquisa por texto em tempo real (com disparo por lupa ou Enter), pílulas de categorias e seletor rápido por status.
- **Zona de Chamados & Ajuda**: Exclusão em massa segura com confirmação de credenciais de administrador e popover de central de ajuda.

---

## 🏛️ Arquitetura & Tecnologias

```mermaid
graph TD
    Client[Navegador / Dispositivo Móvel] -->|HTTPS / REST| AppJS[app.js - Motor Reativo & RBAC]
    AppJS -->|Sincronização / Cache| LocalStorage[LocalStorage - Sessão & Offline First]
    AppJS -->|Operações CRUD & RLS| SupabaseDB[(Supabase PostgreSQL: suporte-tecnico)]
    AppJS -->|Processamento de Imagens| CanvasAPI[HTML5 Canvas - Redimensionamento Base64]
```

- **Frontend**: HTML5 Semântico, CSS3 Moderno (Vanilla com Flexbox/Grid e Glassmorphism) e JavaScript ES6+ Modular.
- **Backend / Banco de Dados**: [Supabase](https://supabase.com) (PostgreSQL com Row Level Security ativo).
- **Servidor Local**: Node.js HTTP Server nativo (porta dinâmica).
- **Hospedagem / CI-CD**: [Vercel](https://vercel.com) com rotas limpas configuradas no `vercel.json`.

---

## 👥 Controle de Acesso (RBAC)

| Perfil | Acessos & Permissões |
| :--- | :--- |
| 👑 **Administrador** | • Visualização total do sistema e relatórios analíticos.<br>• CRUD completo de chamados e exclusão individual ou em massa.<br>• Gerenciamento de Usuários (criar contas, alterar senhas, cargos e dados).<br>• Configuração de Sistema, Logotipo, Ajuda, Categorias e Status. |
| 🛠️ **Técnico** | • Acesso a Painel Geral, Meus Chamados e Relatórios.<br>• Atualização de status e triagem de chamados.<br>• **Restrição de Segurança**: Não pode alterar a prioridade do chamado.<br>• Seções administrativas ocultadas nas configurações. |
| 👤 **Cliente** | • Visualização **exclusiva da página "Meus Chamados"**.<br>• Criação, edição e exclusão de seus próprios chamados.<br>• Atualização de foto, dados do perfil e troca de senha. |

### 🔐 Credenciais Padrão para Demonstração:
- **Admin**: `admin` / `admin`
- **Técnico**: `tecnico` / `123456`
- **Cliente**: `cliente` / `123456`

---

## 💻 Execução Local

### Pré-requisitos:
- [Node.js](https://nodejs.org) versão 18 ou superior instalada.

### Passo a Passo:
```bash
# 1. Clone o repositório
git clone https://github.com/andreprimo71-maker/Suporte-tecnico.git
cd Suporte-tecnico

# 2. Inicie o servidor local
npm start
# ou: node server.js
```

Acesse a aplicação no navegador:
👉 **[http://localhost:8080/login.html](http://localhost:8080/login.html)**

---

## 🚀 Publicação no GitHub

Para vincular o código local ao repositório remoto **`https://github.com/andreprimo71-maker/Suporte-tecnico.git`**:

```bash
# 1. Inicializar o repositório git (se ainda não iniciado)
git init

# 2. Adicionar arquivos respeitando o .gitignore
git add .

# 3. Criar o commit de release inicial
git commit -m "feat: release 2.0.0 - Suporte Tecnico Integrado com Supabase e RBAC"

# 4. Configurar a branch principal
git branch -M main

# 5. Adicionar a origem remota
git remote add origin https://github.com/andreprimo71-maker/Suporte-tecnico.git

# 6. Enviar para o GitHub
git push -u origin main
```

---

## ☁️ Deploy na Vercel

O projeto já contém o arquivo [`vercel.json`](./vercel.json) configurado para suporte a URLs amigáveis.

1. Acesse [vercel.com](https://vercel.com) e faça login com a conta GitHub **`andreprimo71-maker`**.
2. Clique em **"Add New Project"** e selecione o repositório **`Suporte-tecnico`**.
3. Mantenha as configurações padrão (Framework Preset: *Other*) e clique em **"Deploy"**.
4. Sua aplicação estará no ar com HTTPS automático e CDN global!

---

## 🔒 Segurança & Boas Práticas

- **Row Level Security (RLS)**: O banco Supabase possui políticas ativas permitindo operações autorizadas via chave pública anônima.
- **Variáveis de Ambiente**: Arquivo [`.env.example`](./.env.example) disponível para orientar a parametrização em ambientes isolados.
- **Sanitização de Uploads**: As imagens carregadas pelo computador são tratadas no cliente via Canvas, evitando envio de scripts maliciosos ou arquivos excessivamente pesados.

---

## 👨‍💻 Autor

Desenvolvido por **[andreprimo71-maker](https://github.com/andreprimo71-maker)**.

---
*Licença MIT © 2026 Suporte Técnico Integrado.*
