# CAM-IPEN — Portal Institucional e Agendamento de Equipamentos

Aplicação web institucional e sistema simplificado de agendamento de análises para a **Central de Análises Multiusuário (CAM)** do **Instituto de Pesquisas Energéticas e Nucleares (IPEN/CNEN)**.

## Execução local

```bash
npm install
npm run dev
```

A aplicação será iniciada em `http://localhost:3000`.

### Verificação de build e tipagem

```bash
npm run lint
npm run build
```

## Arquitetura simplificada

O projeto separa claramente **conteúdo institucional estático** (em arquivos TypeScript) de **dados operacionais dinâmicos** (gerenciados pelo serviço assíncrono):

```text
src/
├── config/
│   └── schedulingRules.ts    # Horário de funcionamento e limites por técnica (MEV, DRX, etc.)
├── data/
│   ├── staticContent.ts      # Dados institucionais, 7 equipamentos, especificações, equipe e normas
│   └── seedData.ts           # Estado inicial dinâmico de demonstração
├── components/
│   ├── admin/                # 5 seções administrativas: Visão geral, Agendamentos, Equipamentos, Usuários, Avisos
│   ├── layout/               # Navegação pública (5 links) e barra superior de demonstração
│   ├── scheduling/           # Calendário (Mensal/Semanal/Diário) e formulário conciso de solicitação
│   └── ui/                   # Indicadores de status, visuais dos equipamentos, logotipos e feedback
├── contexts/                 # AppContext (estado reativo e alternância entre Visitante, Usuário e Admin)
├── pages/
│   ├── admin/                # Painel Administrativo (/admin)
│   ├── auth/                 # Interfaces demonstrativas de Login, Cadastro e Recuperação de Senha
│   ├── public/               # Início, Equipamentos, Detalhes do Equipamento, Agendamentos, Normas, Contato
│   └── user/                 # Área do Usuário (/usuario: Meus agendamentos e Meu perfil)
├── services/                 # camService.ts (persistência local preparada para futura troca por Supabase)
└── types/                    # database.ts (espelho de 6 tabelas essenciais para PostgreSQL/Supabase)
```

## Autenticação e perfis (Protótipo)

- **Dois perfis de conta**: `user` (**Usuário**) e `admin` (**Administrador**), além da navegação como visitante público.
- A categoria acadêmica ou profissional (pesquisador, docente/orientador, doutorando, mestrando, técnico) é mantida apenas como campo de perfil, sem painéis ou permissões paralelas.
- Na agenda pública, horários ocupados exibem apenas `"Reservado"`, sem expor dados pessoais de solicitantes.

## Preparação para Supabase (6 tabelas)

1. `profiles` — Dados cadastrais e papel da conta (`user` ou `admin`).
2. `equipment` — Tabela mínima de referência com identificadores estáveis ligados ao catálogo estático.
3. `equipment_status` — Status operacional atual e aviso temporário por equipamento.
4. `availability_blocks` — Bloqueios pontuais por manutenção, calibração ou recesso.
5. `bookings` — Solicitações e reservas (`Pendente`, `Confirmado`, `Concluído`, `Rejeitado`, `Cancelado`).
6. `announcements` — Comunicados operacionais (`published` ou `draft`).
