/* =============================================================================
 *  GABPark — instalar.js
 *  Arquivo único que torna o sistema um aplicativo instalável (computador e
 *  celular). Coloque-o na MESMA pasta do index.html. Ele funciona em dois papéis:
 *
 *  1) Na página (carregado pelo index.html):
 *     - registra este mesmo arquivo como service worker;
 *     - mostra o botão "Instalar aplicativo" (via window.GABParkApp);
 *     - avisa quando há versão nova ("Nova versão do GABPark disponível").
 *
 *  2) Como service worker:
 *     - entrega o manifesto e os ícones do aplicativo (embutidos aqui);
 *     - guarda a tela e as bibliotecas para abrir sem internet;
 *     - NUNCA guarda os dados da planilha (script.google.com): sempre ao vivo.
 *
 *  Precisa de https (ex.: GitHub Pages) ou localhost. Aberto direto do disco
 *  (file://) o sistema funciona, mas não fica instalável.
 * ========================================================================== */
const GABPARK_VERSAO = 'gabpark-ea716a2b92';

const GABPARK_ICONES = {
  'icons/icon-192.png': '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',
  'icons/icon-512.png': 'iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAMAAADDpiTIAAABgFBMVEUfTMsWQanQ3rph26KertMJKmISNHBLbcSX3K6uuLUUN38XP6EXQJ0fNKUzM8wAQEAcW58+ZMMAgIBBX6F/v6kAAAD+/v4ZQ7ATNHAVO40iRI4bScQ00pgkS6UQLlsgQH0gPnhle6YURFYedW4YQJwRL2D9+MIRMF85Vo8iiHYus5Unl5AbZGkXP6AxyZZKZ6geZJsmmH3P1+gqqIvl6fJkeZ9xh7aXqMtadKoTOY8VOowVO46ruNUVOowbW5sVOoxMZpkVOosQLVcVOowbS8obSsmGmsYbSsk2WKgYRnK5xNoQLVgbSsnc4e4QLVgPLFYQLVcZV3EQLVgbSsnEzuEbSsoieJEkho2s6bIPQY0XQJsYS8ogenQSKVQcW6BCXZIAAIB5kra3xOQXQJ0XQKEXQKKFmLoAAP8TMlRviMh6kcjX2b0PMFhcc5wXQJ4XQKIeZaCWprTBy94WQJsYVV4AVaoAgP8kZ5EyZaisvOLu7MAUN34XQKEXQKEAVVU0W8BV/0QDAAAAgHRSTlMUDf///whl////po+OGwUE7f8C//8A//7+/v/+//7+///////////////////+//////////////8Sr8//L/+N/0yvby6w/9H////Rj/+OLk7/bm7/T////w4sE/8S//8C//9os9P/ARP///8j/6uS////Tv8DAv/////QVnMD/1o5hBIAACCKSURBVHja7Z35dxvHkcfHju3YOXazBwYzQ0AkrLECARRgARAPkbIoiaRIirR1UOJKlleHLdmy17cdH0mcf31xEBQBztFHdVd3T33x+EPeM/TyUJ+qb1V3z7RXIhVaHv0EBACJACARACQCgEQAkAgAEgFAIgBIBACJACARACQCgEQAkAgAEgGg4v/A+t07u7sbfV2/fn2GTeXBx149e/bsk08++fqPX//zH38uMgDe+p3dDdaYTxHgjM49++SPH79yv2gAeP3Qz4jK8vxPVh+D+wUBYP3u7vUZCTkY/aHi8rOv/3HfcQBkg+9k/p/r/4WDT9z//OWyZgg8m4Lvlv1P5X88iH84+Fv50/f3XQPgwzsQwXfU//s14KgCjD59CK4tuwPAK3c3Zmag4u9y/o9iP9ZXWuqAegDWd2dm4OLvsv+/ZGDMweUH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',
  'icons/maskable-512.png': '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',
  'icons/apple-touch-icon.png': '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'
};
const GABPARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d4ed8"/><stop offset="1" stop-color="#0f2a4a"/></linearGradient>
    <clipPath id="c"><rect x="2" y="2" width="60" height="60" rx="16"/></clipPath>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#bg)"/>
  <g clip-path="url(#c)">
    <path d="M2 46 L62 30" stroke="#fff" stroke-opacity="0.06" stroke-width="14"/>
    <path d="M21 50 V14 H35 a11.5 11.5 0 0 1 0 23 H21" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M27 51 H43" stroke="#fff" stroke-opacity="0.35" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3.2 3.2"/>
    <rect x="25.6" y="19.6" width="14.6" height="12" rx="3.6" fill="#34d399"/>
    <rect x="28.2" y="21.4" width="3.4" height="8.4" rx="1.2" fill="#0f2a4a" opacity="0.85"/>
    <rect x="35.4" y="21.8" width="2.2" height="7.6" rx="1" fill="#0f2a4a" opacity="0.55"/>
    <rect x="24.6" y="20.6" width="1.6" height="2.6" rx="0.8" fill="#fef9c3"/>
    <rect x="24.6" y="28" width="1.6" height="2.6" rx="0.8" fill="#fef9c3"/>
  </g>
  <circle cx="50.5" cy="48" r="3.6" fill="#34d399"/>
</svg>`;

const gabparkManifesto = (base) => ({
  name: 'GABPark — Gestão de vagas oficiais',
  short_name: 'GABPark',
  description: 'Entradas, saídas, reservas e mapa 3D do pátio, com a planilha do Google como base de dados.',
  lang: 'pt-BR',
  id: base,
  start_url: base,
  scope: base,
  display: 'standalone',
  display_override: ['window-controls-overlay', 'standalone'],
  orientation: 'any',
  background_color: '#0b1f38',
  theme_color: '#0b1f38',
  categories: ['business', 'productivity'],
  icons: [
    { src: base + 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: base + 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: base + 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    { src: base + 'icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }
  ],
  shortcuts: [
    { name: 'Mapa 3D', url: base + '#map3d' },
    { name: 'Planta 2D', url: base + '#grid' },
    { name: 'Ocorrências', url: base + '#incidents' }
  ]
});

if (typeof window === 'undefined') {
  /* ===================== PAPEL 2: SERVICE WORKER ===================== */
  const CASCA = GABPARK_VERSAO + '-casca';
  const LIBS = GABPARK_VERSAO + '-libs';
  const BASE = new URL('./', self.location).href;
  const NUNCA = ['script.google.com', 'script.googleusercontent.com', 'googleusercontent.com'];
  const CDNS = ['unpkg.com', 'cdnjs.cloudflare.com', 'cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
  const BIBLIOTECAS = [
    'https://cdn.tailwindcss.com/3.4.17',
    'https://unpkg.com/react@18.3.1/umd/react.production.min.js',
    'https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js',
    'https://unpkg.com/@babel/standalone@7.26.4/babel.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
  ];
  const png = (b64) => { const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
  const virtual = (path) => {
    if (path === 'manifest.webmanifest') return new Response(JSON.stringify(gabparkManifesto(BASE)), { headers: { 'Content-Type': 'application/manifest+json' } });
    if (path === 'icons/icon.svg') return new Response(GABPARK_SVG, { headers: { 'Content-Type': 'image/svg+xml' } });
    if (GABPARK_ICONES[path]) return new Response(png(GABPARK_ICONES[path]), { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'max-age=31536000' } });
    return null;
  };

  self.addEventListener('install', (e) => {
    e.waitUntil(Promise.all([
      caches.open(CASCA).then((c) => c.addAll(['./', './instalar.js']).catch(() => null)),
      caches.open(LIBS).then((c) => Promise.all(BIBLIOTECAS.map((u) => fetch(new Request(u, { mode: 'no-cors' })).then((r) => c.put(u, r)).catch(() => null))))
    ]));
  });

  self.addEventListener('activate', (e) => {
    e.waitUntil(caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => !n.startsWith(GABPARK_VERSAO)).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()));
  });

  self.addEventListener('message', (e) => { if (e.data === 'atualizar') self.skipWaiting(); });

  self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (NUNCA.some((h) => url.hostname.endsWith(h))) return; // dados da planilha: sempre pela rede

    // manifesto e ícones embutidos neste arquivo
    if (url.href.startsWith(BASE)) {
      const v = virtual(url.pathname.slice(new URL(BASE).pathname.length));
      if (v) { e.respondWith(v); return; }
    }

    // a página: rede primeiro (versão nova), cópia guardada sem internet
    if (req.mode === 'navigate') {
      e.respondWith(fetch(req)
        .then((res) => { if (res.ok) { const c = res.clone(); caches.open(CASCA).then((k) => k.put('./', c)); } return res; })
        .catch(() => caches.match('./', { ignoreSearch: true }).then((r) => r || caches.match(req))));
      return;
    }

    // bibliotecas (React, Three.js, fontes…): cache primeiro, atualiza em segundo plano
    if (CDNS.some((h) => url.hostname.endsWith(h))) {
      e.respondWith(caches.open(LIBS).then((c) => c.match(req, { ignoreVary: true }).then((guardado) => {
        const rede = fetch(req).then((res) => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => guardado);
        return guardado || rede;
      })));
      return;
    }

    // demais arquivos do próprio site
    if (url.origin === self.location.origin) {
      e.respondWith(fetch(req).then((res) => { if (res.ok) { const c = res.clone(); caches.open(CASCA).then((k) => k.put(req, c)); } return res; }).catch(() => caches.match(req)));
    }
  });
} else {
  /* ===================== PAPEL 1: NA PÁGINA ===================== */
  (function () {
    let convite = null;
    let esperando = null;
    const avisar = (nome) => window.dispatchEvent(new CustomEvent(nome));
    const head = document.head || document.getElementsByTagName('head')[0];
    const link = (rel, href, extra) => {
      let el = head.querySelector(`link[rel="${rel}"]`);
      if (!el) { el = document.createElement('link'); el.rel = rel; head.appendChild(el); }
      Object.assign(el, extra || {});
      el.href = href;
      return el;
    };

    // ícones e cores da janela (não dependem de outros arquivos)
    const meta = (name, content) => { if (!head.querySelector(`meta[name="${name}"]`)) { const m = document.createElement('meta'); m.name = name; m.content = content; head.appendChild(m); } };
    meta('theme-color', '#0b1f38');
    meta('apple-mobile-web-app-capable', 'yes');
    meta('mobile-web-app-capable', 'yes');
    meta('apple-mobile-web-app-status-bar-style', 'black-translucent');
    meta('apple-mobile-web-app-title', 'GABPark');
    link('apple-touch-icon', 'data:image/png;base64,' + GABPARK_ICONES['icons/apple-touch-icon.png']);
    link('icon', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(GABPARK_SVG), { type: 'image/svg+xml' });

    const https = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    const base = new URL('./', location.href).href;
    // manifesto: servido pelo service worker; até ele assumir, vai uma cópia embutida
    const manifestoEmbutido = () => link('manifest', URL.createObjectURL(new Blob([JSON.stringify(gabparkManifesto(base))], { type: 'application/manifest+json' })));
    if (https && navigator.serviceWorker && navigator.serviceWorker.controller) link('manifest', base + 'manifest.webmanifest');
    else manifestoEmbutido();

    const instalado = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    const plataforma = () => {
      const ua = navigator.userAgent || '';
      if (/iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
      if (/android/i.test(ua)) return 'android';
      return 'desktop';
    };

    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); convite = e; avisar('gabpark:instalacao'); });
    window.addEventListener('appinstalled', () => { convite = null; avisar('gabpark:instalacao'); });

    // API usada pelo sistema (botão "Instalar aplicativo" e aviso de versão nova)
    window.GABParkApp = {
      versao: GABPARK_VERSAO,
      podeInstalar: () => !!convite,
      instalado,
      plataforma,
      async instalar() {
        if (!convite) return 'indisponivel';
        convite.prompt();
        const escolha = await convite.userChoice.catch(() => ({ outcome: 'dismissed' }));
        convite = null;
        avisar('gabpark:instalacao');
        return escolha && escolha.outcome === 'accepted' ? 'aceito' : 'recusado';
      },
      temAtualizacao: () => !!esperando,
      atualizar() { if (esperando) esperando.postMessage('atualizar'); else location.reload(); }
    };

    if ('serviceWorker' in navigator && https) {
      const script = (document.currentScript && document.currentScript.src) || new URL('instalar.js', location.href).href;
      window.addEventListener('load', () => {
        navigator.serviceWorker.register(script, { scope: './' }).then((reg) => {
          const marcar = (sw) => { esperando = sw; avisar('gabpark:atualizacao'); };
          if (reg.waiting && navigator.serviceWorker.controller) marcar(reg.waiting);
          reg.addEventListener('updatefound', () => {
            const novo = reg.installing;
            if (!novo) return;
            novo.addEventListener('statechange', () => { if (novo.state === 'installed' && navigator.serviceWorker.controller) marcar(novo); });
          });
          setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
        }).catch(() => { /* sem service worker: o sistema funciona normalmente */ });
        let tinhaControle = !!navigator.serviceWorker.controller;
        let recarregou = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (!tinhaControle) { tinhaControle = true; link('manifest', base + 'manifest.webmanifest'); return; } // primeira vez: só troca o manifesto
          if (!recarregou) { recarregou = true; location.reload(); } // versão nova aplicada
        });
      });
    }
  })();
}
