# Orguho de ser UNIOESTE — site

Site estático (HTML + CSS + JavaScript puro) feito para ser publicado no **GitHub Pages**, sem servidor próprio, sem cookies e sem rastreadores.

## Estrutura

```
index.html          Página principal (publicações, abaixo-assinado, depoimentos, acervo)
politica.html       Política editorial, privacidade/LGPD e direito de resposta
assets/
  logo.svg          Logo provisória (troque pela arte final)
  favicon.svg       Ícone da aba
  style.css         Estilos
  app.js            Renderização das publicações, compartilhamento etc.
data/
  config.js         Links dos formulários, Supabase, e-mail de contato, URL pública...
  posts.js          Publicações (links, vídeos e documentos)
  depoimentos.js    Depoimentos aprovados pela moderação
supabase/
  peticao.sql       Tabela e funções do abaixo-assinado dinâmico (rodar no Supabase)
```

## Pré-visualizar localmente

Basta abrir `index.html` no navegador. Se preferir um servidor local:

```bash
python -m http.server 8000
# ou
npx serve .
```

## Publicar no GitHub Pages

1. Crie uma conta/repositório dedicado (veja a seção de anonimato abaixo).
2. Envie os arquivos para o repositório (branch `main`).
3. No GitHub: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save**.
4. Em 1–2 minutos o site fica em `https://USUARIO.github.io/NOME-DO-REPO/`.
5. Preencha `urlPublica` em `data/config.js` com esse endereço e faça um novo commit.

Comandos (se usar Git no terminal):

```bash
git init -b main
git add .
git commit -m "Site inicial"
git remote add origin https://github.com/USUARIO/NOME-DO-REPO.git
git push -u origin main
```

## O que editar

### `data/config.js`

| Campo | Para que serve |
|---|---|
| `urlPublica` | Endereço final do site, usado nos botões de compartilhar. |
| `supabaseUrl` | URL do projeto Supabase (ativa o abaixo-assinado dinâmico). |
| `supabaseAnonKey` | Chave **pública** do Supabase (`anon` / `publishable`). Nunca use a `service_role`/secret. |
| `urlAbaixoAssinado` | Alternativa ao Supabase: link de formulário externo. Usado só se o Supabase não estiver configurado. |
| `urlEnvioDepoimento` | Link do formulário externo para enviar depoimentos. Vazio = "Em breve". |
| `emailContato` | E-mail para direito de resposta, correções e privacidade (aparece no rodapé e na política). |
| `assinaturasAtuais` | Contador manual só no modo de link externo (`0` oculta). |
| `textoCompartilhamento` | Texto que acompanha o link compartilhado. |

O GitHub Pages é estático: para o abaixo-assinado funcionar direto no site, use o Supabase (abaixo). Para depoimentos, use um formulário externo (Google Forms, Tally, etc.) e cole o link em `config.js` — **desative a coleta de e-mail/login se não for necessária** e inclua um aviso de privacidade no formulário.

## Abaixo-assinado dinâmico (Supabase)

O formulário fica embutido na página, registra assinaturas, mostra o total e os totais por vínculo (estudantes, docentes, servidores, comunidade) — sem expor nomes nem e-mails publicamente.

1. Crie um projeto gratuito em [supabase.com](https://supabase.com) com uma conta dedicada ao coletivo (sem dados pessoais).
2. No **SQL Editor**, execute o arquivo `supabase/peticao.sql` inteiro.
3. Em **Project Settings → API** (ou "Connect"), copie a **Project URL** e a chave pública (**anon public** ou **publishable**). **Nunca** coloque a chave `service_role`/secret no site.
4. Preencha em `data/config.js`:

   ```js
   supabaseUrl: "https://SEU-PROJETO.supabase.co",
   supabaseAnonKey: "SUA_CHAVE_PUBLICA",
   ```

5. Publique. O bloco "Abaixo-assinado" passa a exibir o contador e o formulário automaticamente.

**Como funciona a segurança:** a tabela `public.assinaturas` fica com RLS ativado e sem nenhuma permissão para o público; o site só chama duas funções SQL (`assinar_peticao` e `estatisticas_peticao`), criadas como `SECURITY DEFINER`. Assim, ninguém consegue listar as assinaturas pela chave pública.

**Privacidade:** o e-mail é convertido em hash SHA-256 dentro do banco e usado apenas para bloquear assinaturas duplicadas — o endereço em si não é gravado. Nome, vínculo, campus e data ficam visíveis apenas no painel do Supabase. Para exportar, rode no SQL Editor:

```sql
select nome, vinculo, campus, criado_em
from public.assinaturas
order by criado_em;
```

**Limitações do MVP:** não há confirmação de e-mail (duplo opt-in) nem captcha. O e-mail único e o campo-armadilha (honeypot) barram o básico, mas alguém com conhecimento técnico ainda pode chamar a função diretamente. Se o abaixo-assinado crescer e sofrer abuso, adicione Cloudflare Turnstile validado por uma Edge Function do Supabase. Se quiser guardar os e-mails para envio de atualizações, isso exige consentimento específico e ajuste no SQL — por padrão, não guardamos.

### `data/posts.js` — publicações

Copie o modelo e cole no início da lista:

```js
{
  id: "slug-curto-sem-acento",
  titulo: "Título da publicação",
  data: "2026-12-18",
  categoria: "Apuração",
  resumo: "Frase de resumo.",
  texto: [
    "Primeiro parágrafo.",
    "Segundo parágrafo."
  ],
  links: [
    { rotulo: "Nome do link", url: "https://exemplo.org/materia" }
  ],
  videos: [
    { titulo: "Nome do vídeo", youtube: "ID_DO_VIDEO" },
    { titulo: "Vídeo local", arquivo: "midia/video.mp4" },
    { titulo: "Vídeo externo", url: "https://exemplo.org/video" }
  ],
  documentos: [
    { rotulo: "Documento (PDF)", url: "docs/arquivo.pdf" }
  ]
}
```

- O ID do YouTube é o trecho depois de `watch?v=` (ex.: `https://www.youtube.com/watch?v=abc123XYZ` → `"abc123XYZ"`).
- Vídeos do YouTube só carregam depois do clique, via `youtube-nocookie.com` (menos rastreamento).
- Documentos e links aparecem automaticamente na seção **Acervo**.
- Evite subir arquivos grandes no GitHub (há limite de tamanho por arquivo e por repositório). Prefira links para repositórios externos ou Archive.org.

### `data/depoimentos.js` — depoimentos aprovados

Depois de moderar, adicione:

```js
window.DEPOIMENTOS = [
  {
    texto: "Relato aprovado e sem dados pessoais.",
    autor: "Anônimo(a)",
    curso: "Ciências Sociais", // opcional
    data: "2026-12-18"         // opcional
  }
];
```

### Logo

`assets/logo.svg` é uma arte provisória inspirada na ideia de "ORGULHO" cortado. Para usar a arte final, substitua o arquivo mantendo o nome (ou troque o `src` em `index.html` e `politica.html`). Evite copiar o logotipo oficial da UNIOESTE: uma arte inspirada/paródica reduz riscos de confusão de marca; o rodapé já traz o aviso de que o site não é oficial.

## Segurança, anonimato e conformidade

Antes de publicar:

- **Conta dedicada:** use uma conta do GitHub só para o projeto, com 2FA, sem dados pessoais no perfil e com `git config user.name` / `user.email` que não identifiquem vocês. Lembre que o GitHub registra dados de acesso (IP, conta) e pode atender ordens judiciais.
- **Repositório público = tudo público:** em plano gratuito, o GitHub Pages exige repositório público. Nunca faça commit de documentos sem redigir dados pessoais (CPF, endereço, telefone, assinaturas, e-mails etc.): eles ficariam no histórico do Git. Documentos sensíveis devem ser redigidos antes.
- **Formulários externos e Supabase:** escolham os provedores com cuidado, coletem o mínimo de dados, deixem claro para que servem e não peçam login. Para depoimentos, prefira formulários sem exigir e-mail nem conta. A política de privacidade já descreve o uso do Supabase e do GitHub Pages; revise-a se mudarem de provedor.
- **Vídeos e links:** só publiquem o que for necessário e legalmente obtido; não incentivem invasão de sistemas, gravações clandestinas ou vazamento de dados pessoais.
- **Apuração:** toda acusação contra pessoa identificada deve ter evidência, direito de resposta e linguagem factual. Guardem internamente o que foi publicado, quando e com base em quê. Na dúvida, consultem um advogado.
- **Canais oficiais:** para denúncias formais, a ouvidoria da universidade, o Ministério Público, o Tribunal de Contas e a Controladoria também são caminhos legítimos — e costumam ser mais eficazes que um site isolado.
