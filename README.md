# Sistema de Agendamento · Garagem Elshaday

Sistema web de agendamento online com painel administrativo, desenvolvido para a Garagem Elshaday, um estúdio de estética automotiva.

## Sobre

O cliente entra com a conta Google, escolhe um serviço (lavagem, polimento, vitrificação, higienização, pacotes) e marca dia e horário. A agenda respeita o horário de funcionamento da garagem e a duração de cada serviço: um serviço de 8 horas que começa à tarde continua no dia útil seguinte, sem passar pelo domingo, e o sistema não deixa dois agendamentos ocuparem o mesmo período.

Do lado da garagem, um painel protegido por senha reúne os agendamentos, o cadastro de serviços e os dados do estabelecimento, além de um painel do dia pensado para ficar aberto numa TV e um checklist de vistoria do veículo que gera PDF.

## Funcionalidades

**Para o cliente**

- Login com Google (NextAuth + Prisma Adapter).
- Página inicial com busca, atalhos por categoria (Limpeza, Polimento, Proteção, Pacotes), os próximos agendamentos do usuário e os pacotes recomendados.
- Catálogo de serviços com filtro por categoria e por palavra-chave no nome.
- Agendamento com calendário e lista de horários livres, calculados a partir do horário de funcionamento (dias úteis e sábado), da duração do serviço e dos agendamentos já existentes.
- Um agendamento ativo por cliente.
- "Meus agendamentos", separados em confirmados e finalizados, com opção de reagendar ou cancelar.
- Avaliação do estabelecimento de 1 a 5 estrelas, com comentário.

**Para a garagem** (`/agendamentos`)

- Acesso por senha.
- Lista de agendamentos com filtro por data no calendário.
- Cadastro, edição e exclusão de serviços (nome, descrição, preço, duração, imagem e categoria).
- Configurações do estabelecimento: nome, endereço, telefones e horários de abertura e fechamento (dias úteis e sábado).
- Painel diário de serviços em tela cheia, com relógio e atualização automática a cada 5 minutos, para deixar aberto numa TV da oficina.
- Checklist de vistoria (`/vistoria`): dados do cliente e do veículo, itens marcados como OK ou avaria, observações, até 3 fotos por item (direto da câmera do celular) e geração do relatório em PDF.

## Tecnologias

- Next.js 14 (App Router, Server Actions) e React 18
- TypeScript
- PostgreSQL com Prisma ORM (migrations e seed)
- NextAuth.js com login Google e `@auth/prisma-adapter`
- Tailwind CSS e componentes shadcn/ui (Radix UI)
- React Hook Form e Zod
- date-fns e react-day-picker
- jsPDF e jspdf-autotable (PDF da vistoria)
- ESLint, Prettier, Husky, lint-staged e git-commit-msg-linter

## Como rodar

Pré-requisitos: Node.js 18 ou superior e um banco PostgreSQL.

1. Instale as dependências (o `prepare` já roda o Husky e o `prisma generate`):

   ```bash
   npm install
   ```

2. Crie um arquivo `.env` na raiz com as variáveis abaixo (o `.env` está no `.gitignore`):

   | Variável | Para que serve |
   | --- | --- |
   | `DATABASE_URL` | conexão com o PostgreSQL |
   | `DIRECT_URL` | conexão direta, usada pelo Prisma nas migrations |
   | `GOOGLE_CLIENT_ID` | credencial OAuth do Google |
   | `GOOGLE_CLIENT_SECRET` | credencial OAuth do Google |
   | `NEXTAUTH_SECRET` | chave de assinatura das sessões do NextAuth |

3. Crie as tabelas e carregue os dados iniciais (estabelecimento e serviços):

   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```

4. Crie a senha inicial do painel administrativo e troque-a na tabela `AdminSettings` antes de usar fora do ambiente local:

   ```bash
   npx ts-node --compiler-options '{"module":"commonjs"}' scripts/seed-admin.ts
   ```

5. Rode o projeto:

   ```bash
   npm run dev     # http://localhost:3000
   npm run build   # build de produção
   npm start       # serve o build
   npm run lint
   ```

## Estrutura

```
app/
├── page.tsx                 # página inicial
├── services/                # catálogo com filtro por categoria
├── establishments/[id]/     # página do estabelecimento e avaliações
├── bookings/                # agendamentos do cliente
├── agendamentos/            # painel administrativo
│   └── _components/         # abas, painel diário, serviços, configurações
├── vistoria/                # checklist de vistoria com PDF
├── api/
│   ├── auth/[...nextauth]/  # rotas do NextAuth
│   └── ratings/             # avaliações
├── _actions/                # Server Actions (agendar, reagendar, serviços, admin)
├── _data/                   # consultas de agendamentos
├── _lib/                    # Prisma, NextAuth e regras de horário
├── _constants/              # horários e categorias
└── _components/             # componentes da interface e shadcn/ui
prisma/
├── schema.prisma            # User, Booking, Service, Establishment, Rating...
├── migrations/
└── seed.ts                  # estabelecimento e serviços iniciais
scripts/seed-admin.ts        # senha inicial do painel
```

## Autor

**Jhonathan Henrique**, desenvolvedor de software, formado em Análise e Desenvolvimento de Sistemas e cursando pós-graduação em Engenharia de Software. Santa Catarina.

- Site: [jhonathanhenrique.com.br](https://jhonathanhenrique.com.br)
- LinkedIn: [linkedin.com/in/jhonathannhenrique](https://www.linkedin.com/in/jhonathannhenrique/)
