# Bella Massa Pizzaria - Frontend

Projeto front completo funcionando para Vercel.

## Arquivos
- index.html
- script.js
- manifest.json
- vercel.json
- assets/logo.png
- assets/banner.mp4

## Como conectar no backend

No `script.js`, está assim:

```js
const API_URL = "/api";
```

Use isso se o backend estiver no mesmo projeto da Vercel.

Se o backend estiver separado, troque para:

```js
const API_URL = "https://SEU-BACKEND.vercel.app/api";
```

## Rotas esperadas
- `/api/categorias`
- `/api/produtos`

## Campos aceitos nos produtos
O front aceita tanto:

```js
categoriaId
```

quanto:

```js
categoria_id
```

Assim ele funciona com os dois formatos.
