// la página ahora va en buscador.js
fetch(location.href.split('#')[0], { cache: 'reload' }).catch(() => 0).then(() => { try { if (Date.now() - (+sessionStorage.getItem('portada') || 0) < 60000) return; sessionStorage.setItem('portada', Date.now()) } catch {} location.reload() });
