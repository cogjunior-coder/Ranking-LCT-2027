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
