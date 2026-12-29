# VIVA+ — Tudo num só lugar

Projeto **Vite + React + TypeScript + Tailwind CSS**, pronto para **GitHub**, **Vercel** e build Android (**Capacitor 7**, package `com.esmaelmatunta.vivaplus.app`).

## Estrutura

- `index.html` — entrada Vite com `<script type="module" src="/src/main.tsx"></script>`
- `src/main.tsx` — importa `./App.tsx` e `./index.css`
- `src/App.tsx` — aplicação principal VIVA+
- `src/screens/` — todos os ecrãs (Início/Feed, Vídeos, Jogos, Perfil/Configurações, Notícias, Desporto, Conversas, etc.)
- `src/components/` — componentes reutilizáveis (TopBar, BottomNav, AdBanner, InterstitialAdModal, etc.)
- `public/app-ads.txt` — verificação AdMob (`pub-2366570342451777`)
- `vercel.json` — configuração pronta para deploy no Vercel
- `.github/workflows/build-apk.yml` — workflow automático para gerar APK Android no GitHub Actions

## Comandos locais

```bash
npm install
npm run dev      # inicia o servidor de desenvolvimento (porta 3000)
npm run build    # gera a pasta dist/ para produção
npm run preview  # pré-visualiza o build final
npm run lint     # verifica tipos TypeScript (tsc --noEmit)
```

## Deploy no Vercel

1. Sobe este repositório para o **GitHub**.
2. No **Vercel**, clica em **Add New → Project** e importa o repositório.
3. O Vercel deteta automaticamente `vite`, `npm run build` e a pasta `dist/`.
4. Clica em **Deploy**.

## Variáveis de ambiente opcionais

Copia `.env.example` para `.env` se quiseres ligar APIs externas opcionais (`GEMINI_API_KEY`, `YOUTUBE_API_KEY`, `GNEWS_API_KEY`, `VITE_ADSENSE_CLIENT`, `VITE_ADSENSE_BANNER_SLOT`). Nunca comites o ficheiro `.env` no GitHub.
