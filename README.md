<div>

# 🗓️ Sistema de Agendamento Genérico - Garagem Elshaday

Meu objetivo é criar uma aplicação web que permita agendar serviços de diversos tipos de estabelecimentos de forma simples e eficiente, facilitando a vida dos clientes e prestadores de serviço. O sistema permite que os usuários encontrem estabelecimentos, visualizem serviços disponíveis, façam reservas e gerenciem seus agendamentos diretamente do celular.

## 🚀 Tecnologias

Este projeto foi desenvolvido com as seguintes tecnologias:

- [React](https://reactjs.org)
- [Next.js](https://nextjs.org)
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com)
- [Prisma](https://www.prisma.io)
- [PostgreSQL](https://www.postgresql.org)
- [NextAuth.js](https://next-auth.js.org)
- [Shadcn UI](https://ui.shadcn.com)
- [Lucide React](https://lucide.dev)

## 💻 Projeto

- O Website está disponível em `https://sistema-agendamento-elshaday.vercel.app`.

---

### Funcionalidades

- 🔍 **Pesquisa de Estabelecimentos**: Encontre rapidamente locais próximos e populares. <br/>
- 📅 **Agendamento Online**: Escolha o serviço, a data e o horário de sua preferência. <br/>
- 👤 **Perfil do Usuário**: Gerencie seus agendamentos e histórico de serviços. <br/>
- 📱 **Design Responsivo**: Acesse de qualquer dispositivo, seja computador ou celular. <br/>

---

## 🛠️ Instalação

Antes de começar, você precisará ter o [Node.js](https://nodejs.org/en/) e o [Git](https://git-scm.com/) instalados em sua máquina. Além disso, é recomendável ter um banco de dados PostgreSQL configurado.

1. Clone o repositório:
   ```bash
   git clone https://github.com/jhonathanhenrique/SistemaAgendamento-GaragemElshaday.git
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Configure as variáveis de ambiente:
   Crie um arquivo `.env` na raiz do projeto e adicione as seguintes variáveis:
   ```env
   DATABASE_URL="postgresql://usuario:senha@host:porta/banco?schema=public"
   NEXTAUTH_SECRET="sua_chave_secreta"
   GOOGLE_CLIENT_ID="seu_google_client_id"
   GOOGLE_CLIENT_SECRET="seu_google_client_secret"
   ```

4. Execute as migrações do Prisma:
   ```bash
   npx prisma migrate dev
   ```

5. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

6. Acesse `http://localhost:3000` em seu navegador.

---

## ✅ Checklist

- [x] Mostrar estabelecimentos recomendados e populares
- [x] Pesquisar estabelecimentos por nome ou serviço
- [x] Página de estabelecimentos com detalhes e serviços

## Detalhes do Estabelecimento
- [x] Imagem do Estabelecimento, com botões de ações
- [x] Mostrar informações do Estabelecimento
- [x] Mostrar descrição do Estabelecimento
- [x] Mostrar serviços do Estabelecimento
- [x] Avaliar o Estabelecimento

## Agendamento
- [x] Botão para fazer agendamento
- [x] Selecionar data e horário para agendamento
- [x] Resumo do agendamento
- [x] Confirmação de agendamento com validações
- [x] Listagem de agendamentos (confirmados e finalizados)
- [x] Detalhes do agendamento
- [x] Cancelar agendamento
- [x] Editar agendamento

## Tela Inicial

- [x] Criar componente de header
- [x] Criar um Menu com Buscas Rápidas
- [x] Adicionar um banner
- [x] Mostrar agendamentos
- [x] Mostrar barbearias recomendadas e populares
- [x] Adicionar um footer
- [x] Adicionar um menu lateral

## Detalhes da Barbearia

- [x] Imagem da Barbearia, com botões de ações
- [x] Mostrar informações da Barbearia
- [x] Mostrar avaliações
- [x] Mostrar descrição da Barbearia
- [x] Mostrar serviços

## Login com Google

- [x] Tornar possivel o login com Google (NextAuth)
- [x] Adicionar um botão de login no menu lateral

## Reserva com Barbeiro

- [x] Criar um modal de reserva
- [x] Mostrar os horários disponíveis
- [x] Mostrar os serviços disponíveis
- [x] Autenticar o usuário

## Tela de Agendamentos

- [x] Mostrar os agendamentos do usuário
- [x] Mostrar os detalhes do agendamento
- [x] Cancelar um agendamento
