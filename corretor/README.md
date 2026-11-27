# LP Corretor Hubfi — versão temporária

Página estática (HTML + CSS + JS puro, sem build). Pronta para a Vercel.

## Estrutura
```
index.html          página completa (estilos e scripts no próprio arquivo)
vercel.json         cache dos arquivos em /assets e cabeçalhos de segurança
assets/favicon.svg  ícone da aba (selo Hubfi)
assets/img/         fotos e telas da plataforma (.webp) + og-image.jpg
assets/logos/       logos das instituições financeiras
```

## Como publicar na Vercel
**Pelo painel (mais rápido):** vercel.com → Add New → Project → arraste esta pasta (ou importe o repositório do GitHub).
Em "Framework Preset" escolha **Other**. Não há comando de build nem pasta de saída: deixe os campos em branco.

**Pela linha de comando:**
```
npm i -g vercel
cd site
vercel          # pré-visualização
vercel --prod   # produção
```
Depois, em Settings → Domains, aponte o subdomínio desejado (ex.: corretor.hubfi.com.br).

## Depois de publicar
- **Prévia no WhatsApp/LinkedIn:** troque `content="assets/img/og-image.jpg"` (meta `og:image`, no `<head>`)
  pela URL completa, ex.: `https://corretor.hubfi.com.br/assets/img/og-image.jpg`. Algumas redes não aceitam caminho relativo.

## O que trocar quando estiver pronto
| Item | Onde no index.html |
|---|---|
| VSL | procure `CAPA TEMPORÁRIA` e substitua o bloco `.cover` pelo embed do vídeo |
| Depoimentos | procure `DEPOIMENTOS` e insira o bloco de vídeos |
| Destino dos botões | todos usam `https://wa.me/5581995269860?text=...` — busque e substitua pelo link do formulário |
| Mensagem do WhatsApp | parâmetro `text=` dos mesmos links (texto com codificação de URL) |

Cada botão tem um atributo `data-cta` (header, hero, sla, zero, final, sticky) para rastreamento de cliques no GA4/Tag Manager.
