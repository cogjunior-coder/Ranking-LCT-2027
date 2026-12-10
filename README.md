# Ranking de Tênis LTC 2027 — site (GitHub + Supabase + Vercel)

Site estático (HTML + JavaScript, sem etapa de build). Os dados ficam no Supabase.
Qualquer pessoa com o link consulta; só administradores (login) gravam.

## Arquivos

| Arquivo | Para que serve |
| --- | --- |
| `index.html`, `app.js`, `logic.js`, `reports.js`, `xlsx.js`, `pdf.js`, `tests.js`, `logo.png` | O app (o mesmo código do artefato) |
| `platform.js` | Liga o app ao Supabase (banco, login e downloads) |
| `config.js` | **Você preenche** com a URL e a chave anon do seu projeto Supabase |
| `supabase.sql` | Cria as tabelas e as regras de segurança no Supabase |
| `supabase_jogadores.sql` | Contas de jogadores: dados privados (e-mail, CPF, telefone), cadastro conferindo e-mail + CPF e lançamento pelo mandante |

## 1. Supabase

1. Crie um projeto (região sugerida: South America – São Paulo).
2. **SQL Editor → New query**: cole o conteúdo de `supabase.sql` e clique **Run**.
3. **Authentication → Users → Add user → Create new user**: seu e-mail e uma senha forte, marcando *Auto Confirm User*.
4. Volte ao **SQL Editor** e rode (com o seu e-mail):
   ```sql
   insert into public.ltc_admins (user_id) select id from auth.users where email = 'seu-email@exemplo.com';
   ```
5. **Authentication → Sign In / Providers**: desligue *Allow new users to sign up* (ninguém se cadastra sozinho).
6. **Project Settings → API** (ou botão **Connect**): copie a *Project URL* e a chave *anon / publishable*.

## 2. config.js

Abra `config.js` e cole a URL e a chave anon. A chave anon é pública por natureza; quem protege os dados
são as regras do `supabase.sql`. **Nunca** use a chave `service_role` / `secret`.

## 3. GitHub

1. **New repository** → nome `ltc-ranking-2027` → *Private* ou *Public* (tanto faz) → **Create**.
2. **uploading an existing file** → arraste todos os arquivos desta pasta (já com o `config.js` preenchido) → **Commit changes**.

## 4. Vercel

1. **Add New → Project → Import** o repositório `ltc-ranking-2027`.
2. *Framework Preset*: **Other**. Deixe Build Command e Output Directory vazios.
3. **Deploy**. O site fica em algo como `https://ltc-ranking-2027.vercel.app`.
4. (Opcional) **Settings → Domains** para usar um domínio próprio.

Cada novo commit no GitHub publica uma nova versão automaticamente.

## 5. Trazer os dados do artefato

1. No artefato do Claude: **Configurações → Backup e exportação → Exportar backup** (gera o `.json`).
2. No site novo: **Entrar** (canto superior direito) com o usuário administrador.
3. **Configurações → Backup e exportação → Importar backup** → escolha o `.json`.
4. Confira inscritos, sorteio, resultados e classificação.

## Conferências

- Rodapé do menu lateral deve mostrar **Base no Supabase**. Se aparecer *Sem persistência*, o `config.js` não foi preenchido.
- Sem login: faixa **Visualização somente leitura**.
- Com login de administrador: botão **Sair**, e o indicador mostra **Salvo às hh:mm** após cada alteração.
- **Configurações → Testes** roda os 101 testes automáticos no navegador.

## Outros administradores

Crie o usuário em *Authentication → Users* e rode o `insert into public.ltc_admins …` com o e-mail dele.

## Contas de jogadores (e-mail + CPF)

1. **SQL:** no SQL Editor, abra uma aba nova (+), cole o `supabase_jogadores.sql` inteiro e clique em **Run**.
2. **Authentication → Sign In / Providers:**
   - ligue **Allow new users to sign up** (o banco só vincula a conta se e-mail + CPF baterem com uma inscrição);
   - em **Email**, desligue **Confirm email** (o envio de e-mails padrão do Supabase é limitado; a conferência de e-mail + CPF já faz o papel da confirmação).
3. Suba os arquivos novos no GitHub (Add file → Upload files → Commit changes).
4. No site, entre como administrador e complete **e-mail e CPF** de cada inscrito (Inscrições → editar). A coluna **Acesso** mostra: *Falta e-mail/CPF*, *Aguardando cadastro* ou *Conta criada*.
5. Envie o link do site aos jogadores: **Entrar → Criar conta**, com o mesmo e-mail e CPF da inscrição.

Regras:
- E-mail, CPF e telefone ficam só na tabela privada `ltc_people`; visitantes e jogadores não veem.
- O jogador lança apenas os jogos em que é **mandante** (inclusive W.O.), uma vez por jogo. Correções e exclusões: só o administrador.
- O site se atualiza sozinho a cada 20 segundos. Se dois usuários gravarem ao mesmo tempo, o lançamento do jogador nunca é sobrescrito: o administrador recebe um aviso para refazer a última alteração.
- **Jogador esqueceu a senha:** em Authentication → Users, apague a conta dele; ele cria de novo pelo site (os resultados não são afetados).

## Permissões

- **Administrador** (usuários em `ltc_admins`): tudo — inscrições, sorteio, resultados, correções, Configurações, backup, exportações, demonstração e testes.
- **Jogador inscrito com conta**: só consulta, e lança o resultado dos próprios jogos como mandante.
- **Visitante**: só consulta. Configurações e botões de exportar ficam ocultos para jogadores e visitantes.

## Ícone na tela inicial do celular

O site tem manifesto de aplicativo (`manifest.json`) e ícones com o logo do LTC sobre fundo azul.
- **iPhone (Safari):** botão Compartilhar → **Adicionar à Tela de Início**.
- **Android (Chrome):** menu ⋮ → **Adicionar à tela inicial** (ou **Instalar app**).
Abre em tela cheia, sem a barra do navegador. Se já tinha adicionado antes, remova o atalho antigo e adicione de novo para pegar o ícone novo.

## Notificações no celular

Arquivos: `sw.js` (recebe as notificações), pasta `api/` (funções do servidor no Vercel), `package.json`, `vercel.json` e `supabase_notificacoes.sql`.

1. **Supabase → SQL Editor:** rode o `supabase_notificacoes.sql`.
2. **Supabase → Project Settings → API Keys → Secret keys:** copie a chave `sb_secret_…` (ícone do olho para mostrar).
3. **Vercel → projeto → Settings → Environment Variables:** crie
   - `SUPABASE_SECRET_KEY` = a chave `sb_secret_…`;
   - `CRON_SECRET` = uma senha longa qualquer (protege o envio automático).
4. **GitHub:** suba os arquivos novos e alterados, incluindo a pasta `api` inteira. O Vercel publica sozinho.
   Se as variáveis foram criadas depois da publicação: Vercel → Deployments → ⋯ → **Redeploy**.
5. **No celular:** abra o Ranking pelo ícone da tela de início, entre na sua conta e toque em **Ativar notificações** no Dashboard. Chega uma notificação de teste.

Envios automáticos: resultado lançado (para o adversário; correções do administrador avisam os dois), dia 1 (classificação do mês anterior e jogos do mês) e dia 20 (jogos do mês sem placar), por volta das 8h.
Avisos manuais: **Configurações → Avisos** (todos, Classe A ou Classe B).
