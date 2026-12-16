# HyperCamp · IFBA Campus Irecê

App mobile (PWA) dos estudantes do Campus Irecê: acesso ao SUAP e ao Classroom, notícias do campus,
desafios das matérias (Jogos.Esi), jogos feitos por alunos (Jogos.Alu), avisos, chat, agenda, loja de pontos
e um avatar 2D em pixel art personalizável.

Projeto da disciplina de Programação Web.

## Tecnologias

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS 4**
- **Supabase**: login com Google, banco PostgreSQL com RLS, Realtime para chat e "online"
- **Vercel** para hospedagem
- PWA: instalável no celular pelo navegador ("Adicionar à tela inicial")

## Rodar localmente

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Sem configurar o Supabase, o app roda em **modo demonstração**:
o login aceita qualquer e-mail `@ifba.edu.br` e os dados ficam salvos só no navegador.
No modo demonstração a conta entra como admin, para mostrar também o painel de administração.

## Telas

| Rota | O que faz |
| --- | --- |
| `/login` | Login com e-mail institucional (`@ifba.edu.br`) |
| `/avatar` | Criador de avatar em pixel art: pele, 12 cabelos, olhos, boca, roupas, acessórios, mascote (dá para provar itens da loja) |
| `/` | Início: SUAP, Notícias, Perfil, Class, Jogos.Esi, pontos, Avisos, Chat, Jogos.Alu, Agenda, Loja, avatar e alunos online |
| `/noticias` | Notícias publicadas pelos admins, com links do site e Instagram |
| `/jogos-esi` | Desafios de múltipla escolha por matéria |
| `/avisos` | Avisos do e-mail institucional, com filtro por categoria |
| `/chat` | Chat do campus, salas por semestre e grupos privados |
| `/jogos-alu` | Jogos dos alunos com link do GitHub e feedback |
| `/agenda` | Calendário com eventos do campus e anotações pessoais |
| `/loja` | Loja estilo Steam: pacotes em destaque, ofertas, raridades e prévia no seu avatar |
| `/estilo` | Meu estilo: tema (paleta), fundo, botões, ícones, fonte e efeitos |
| `/pontos` | Saldo, como ganhar e histórico |
| `/perfil` | Dados, coleção e sair |
| `/admin` | Publicar notícias, criar desafios e aprovar jogos |
| `/ajuda` | Central de ajuda (botão "?" em todas as telas): assistente que responde perguntas sobre o app e o SUAP e manual escrito com busca |

O assistente da central de ajuda é uma IA básica baseada em regras (`src/lib/assistente.ts`): compara as
palavras da pergunta com a base do manual (`src/lib/ajuda.ts`) e responde com o tópico mais provável e
sugestões. Roda no próprio aparelho, sem custo e sem enviar a pergunta para fora. Para mudar ou incluir
respostas, edite `src/lib/ajuda.ts`.

## Personalização

O catálogo inteiro fica em `src/lib/catalogo.ts`: 67 itens pagos em 4 raridades (comum, raro, épico, lendário),
mais 6 pacotes com desconto. A arte é gerada por código, sem imagens:

- `src/lib/avatar.ts`: avatar 32×44 em camadas, com sombreado e contorno automáticos.
- `src/lib/cenas.ts`: 10 fundos em pixel art (campus, biblioteca, laboratório, caatinga, São João…).
- `src/lib/visual.ts`: 11 temas de cores, aplicados como variáveis CSS.

## Segurança

- Login só com contas `@ifba.edu.br`: verificado no Google (`hd`), na rota `/auth/callback` e num gatilho do banco.
- **RLS em todas as tabelas** (`supabase/schema.sql`): cada aluno só lê e altera o que é dele.
- Pontos, compras, respostas de desafios e feedbacks são processados **no servidor** (funções `security definer`).
  O aluno não consegue dar pontos a si mesmo pelo navegador.
- O gabarito dos desafios fica numa tabela que o aluno não consegue ler.
- O avatar só aceita itens que a pessoa comprou (validado no banco).
- Limites de tamanho em todos os textos e anti-spam no chat (10 mensagens/minuto).
- Links externos validados (`https://`; repositórios só de `github.com`).
- Cabeçalhos HTTP de segurança (CSP, HSTS, X-Frame-Options etc.) em `next.config.ts`.

## Configurar o Supabase

1. Crie um projeto em https://supabase.com.
2. No **SQL Editor**, rode todo o arquivo `supabase/schema.sql` e depois `supabase/seed-loja.sql`
   (os itens e pacotes da loja). Se mudar o catálogo em `src/lib/catalogo.ts`, rode `npm run seed:loja`
   para gerar o seed de novo e execute-o outra vez: ele atualiza sem apagar o que os alunos compraram.
   Rode também `supabase/seed-disciplinas.sql` (as matérias dos desafios; edite a lista antes).
3. Em **Authentication > Providers > Google**, ative o Google com o Client ID e Secret criados no
   Google Cloud Console (tipo "Aplicativo da Web"). Redirecionamento autorizado:
   `https://SEU-PROJETO.supabase.co/auth/v1/callback`.
4. Em **Authentication > URL Configuration**, coloque a URL do site (ex.: `https://hypercamp.vercel.app`)
   e adicione `http://localhost:3000/**` nas Redirect URLs.
5. Copie `.env.example` para `.env.local` e preencha a URL e a chave `anon`. O login de verdade só liga
   com `NEXT_PUBLIC_LOGIN_SUPABASE=ativo`; sem essa variável o app continua em modo demonstração, mesmo
   com a URL e a chave presentes (a integração Supabase + Vercel cria essas duas sozinha).
6. Depois de entrar uma vez, torne sua conta admin no SQL Editor:
   `update perfis set papel = 'admin' where email = 'seu.email@ifba.edu.br';`

Com o login ligado, o app troca o modo demonstração (`src/lib/store-demo.tsx`) pelo modo Supabase
(`src/lib/store-supabase.tsx`): as telas são as mesmas, mas os dados vêm do banco, pontos e compras
passam pelas funções do banco, o chat chega em tempo real e o contador "online" mostra quem está com
o app aberto. Quem entra começa como aluno, com 0 pontos.

## Publicar na Vercel

1. Importe o repositório do GitHub em https://vercel.com/new.
2. Em **Environment Variables**, adicione `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   (ou conecte a integração do Supabase, que faz isso sozinha). Quando o login Google estiver configurado,
   adicione também `NEXT_PUBLIC_LOGIN_SUPABASE=ativo`.
3. Deploy. Depois, coloque a URL da Vercel no Supabase (passo 4 acima).
