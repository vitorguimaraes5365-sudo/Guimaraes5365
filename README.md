# CAR7 Veículos — site + painel administrativo

Site da CAR7 Veículos (Sete Lagoas/MG), feito com Next.js 16, TypeScript, Tailwind CSS 4, Postgres (Drizzle ORM) e Vercel Blob para as fotos.

- Site público: início, estoque com filtros, página de cada carro, financiamento (simulador), venda seu carro, sobre e contato.
- Painel em `/admin`: só o administrador logado pode cadastrar, editar, marcar como vendido/reservado ou excluir carros.
- O estoque é **100% manual**. Não existe importação do Instagram nem cadastro de carro por área pública.

## Publicar na Vercel

1. Na Vercel: **Add New → Project** e importe este repositório do GitHub (framework: Next.js, sem mudar nada).
2. No projeto, aba **Storage**:
   - **Create Database → Neon (Postgres)** e conecte ao projeto (todas as environments). Isso cria `DATABASE_URL`.
   - **Create → Blob**, com acesso **Public**, e conecte ao projeto. Isso cria `BLOB_READ_WRITE_TOKEN`.
3. Em **Settings → Environment Variables**, adicione:
   - `ADMIN_EMAIL` — e-mail de login do administrador
   - `ADMIN_INITIAL_PASSWORD` — senha provisória (mín. 10 caracteres, letras e números)
   - `ADMIN_NAME` — nome que aparece no histórico (opcional)
   - `SITE_URL` — só quando tiver domínio próprio (ex.: `https://www.car7veiculos.com.br`)
4. **Deployments → Redeploy**. O build (`npm run vercel-build`) cria as tabelas e o administrador automaticamente.
5. Acesse `https://SEU-PROJETO.vercel.app/admin`, entre com o e-mail e a senha provisória e defina a senha definitiva.
   Depois apague `ADMIN_INITIAL_PASSWORD` das variáveis da Vercel.

Domínio próprio: **Settings → Domains**. Depois de configurar, preencha `SITE_URL` e faça redeploy.

## Desenvolvimento local

Requisitos: Node.js 22+ e um Postgres (local ou um banco Neon de teste).

```bash
npm install
cp .env.example .env        # preencha DATABASE_URL e ADMIN_*
npm run setup               # cria as tabelas e o administrador
npm run dev
```

Sem `BLOB_READ_WRITE_TOKEN`, as fotos ficam em `data/uploads` (apenas para desenvolvimento).

| Comando | Para quê |
| --- | --- |
| `npm run admin:create -- "Nome" email@loja.com` | Cria outro administrador (mostra uma senha provisória uma vez) |
| `npm run seed:examples` | Cadastra 3 carros de **EXEMPLO** (fictícios). O painel tem um botão “Apagar exemplos” |
| `npm run db:generate` | Gera migração após mudar `src/lib/db/schema.ts` |

**Backup:** o Neon guarda histórico do banco (restauração por ponto no tempo, conforme o plano). As fotos ficam no Vercel Blob.

## Como a loja cadastra um carro novo (pelo celular)

1. Abra `seusite.com.br/admin` e entre com e-mail e senha.
2. Toque em **+ Adicionar**.
3. Em **Fotos**, toque em “Adicionar fotos” e escolha várias de uma vez. A primeira é a capa; use ← → para mudar a ordem. As fotos são comprimidas automaticamente.
4. Preencha marca, modelo, versão, anos, preço, km, câmbio e combustível (obrigatórios). Cor, portas, final da placa, opcionais (um por linha) e descrição são opcionais.
5. Se quiser mostrar uma simulação no anúncio, preencha entrada, nº de parcelas e valor da parcela. Se deixar vazio, não aparece.
6. Marque **Mostrar em destaque** para o carro aparecer na página inicial.
7. Toque em **Salvar**. O carro já aparece no site.

Quando vender: na lista de veículos, toque em **Marcar vendido** (sai do estoque ou aparece como “Vendido”, conforme a opção em *Dados da loja*). **Excluir** apaga de vez, inclusive as fotos.

Tudo fica registrado em **Histórico** (quem fez, o quê, data e hora). Os pedidos de avaliação de usados aparecem em **Mensagens**.

## O que falta a loja informar antes de publicar

- [ ] **Número de WhatsApp** (em *Dados da loja*). Enquanto estiver vazio, todos os botões de WhatsApp ligam para o telefone (31) 3151-6819.
- [ ] **Horário de funcionamento** (em *Dados da loja*). Enquanto estiver vazio, não aparece no site.
- [ ] **Logo em boa qualidade** (SVG ou PNG transparente). Hoje o logo é provisório em texto, em `src/components/Logo.tsx`. Com o logo, conferir também o tom de laranja em `src/app/globals.css` (`--color-brand`).
- [ ] **Fotos reais do estoque** e, se quiser, uma foto horizontal para a abertura do site (em *Dados da loja*).
- [ ] (Opcional) **Taxa de referência do simulador**. Sem ela, o simulador usa 1,99% a.m. e avisa que é ilustrativa.
- [ ] Domínio próprio e `SITE_URL` na Vercel (sem isso, os links compartilhados usam o endereço *.vercel.app).

## Segurança (resumo)

- Segredos só nas variáveis de ambiente da Vercel (ou `.env` local, fora do Git). No repositório existe apenas `.env.example` com valores falsos.
- Senhas com hash `scrypt` e salt; nunca em texto puro.
- Sessão em cookie `httpOnly`/`secure`, expira em 8 horas, botão Sair; o token fica só no cookie (o banco guarda só o hash).
- Login limitado: 5 falhas por IP ou 10 por conta a cada 15 minutos.
- Toda alteração (carros, fotos, dados da loja, mensagens) confere no servidor se o usuário é administrador; não depende de esconder botões.
- Uploads: só imagens, conferindo o conteúdo do arquivo (não só a extensão), limite de 4 MB por foto (o painel reduz a foto no celular antes de enviar), metadados removidos (inclui GPS).
- Formulário público com campo armadilha, tempo mínimo de preenchimento e limite de 5 envios por hora por visitante. Os dados dos clientes só aparecem no painel.
- `/admin` e `/api` ficam fora dos buscadores (robots.txt + noindex).

Antes de publicar: `git grep -nI -E "senha|password|token|secret" -- ':!*.md'` e confira que não há nenhum valor real.
