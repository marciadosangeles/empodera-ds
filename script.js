{
  const raiz = document.documentElement;
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const ler = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };

  const passos = [0.9, 1, 1.15, 1.3, 1.5];
  const salvo = ler('empodera-fonte');
  let nivel = salvo === null ? 1 : Number(salvo);
  if (!Number.isInteger(nivel) || nivel < 0 || nivel >= passos.length) nivel = 1;
  const aplicarFonte = () => {
    raiz.style.setProperty('--escala', passos[nivel]);
  };
  const avisar = (texto) => {
    let viva = document.getElementById('aviso-vivo');
    if (!viva) {
      viva = document.createElement('div');
      viva.id = 'aviso-vivo';
      viva.setAttribute('aria-live', 'polite');
      viva.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
      document.body.appendChild(viva);
    }
    viva.textContent = texto;
  };
  document.getElementById('fonte-mais').addEventListener('click', () => {
    if (nivel < passos.length - 1) { nivel++; aplicarFonte(); guardar('empodera-fonte', nivel); avisar('Texto maior'); }
    else avisar('O texto já está no tamanho máximo');
  });
  document.getElementById('fonte-menos').addEventListener('click', () => {
    if (nivel > 0) { nivel--; aplicarFonte(); guardar('empodera-fonte', nivel); avisar('Texto menor'); }
    else avisar('O texto já está no tamanho mínimo');
  });
  aplicarFonte();

  const botaoContraste = document.getElementById('contraste');
  const aplicarContraste = (ativo) => {
    raiz.classList.toggle('alto-contraste', ativo);
    botaoContraste.setAttribute('aria-pressed', String(ativo));
    botaoContraste.setAttribute('aria-label', ativo ? 'Desativar alto contraste' : 'Ativar alto contraste');
  };
  aplicarContraste(ler('empodera-contraste') === '1');
  botaoContraste.addEventListener('click', () => {
    const ativo = !raiz.classList.contains('alto-contraste');
    aplicarContraste(ativo);
    guardar('empodera-contraste', ativo ? '1' : '0');
    avisar(ativo ? 'Alto contraste ativado' : 'Alto contraste desativado');
  });

  document.getElementById('ano').textContent = String(new Date().getFullYear());

  const form = document.getElementById('form-contato');
  if (form) {
  const status = document.getElementById('status');
  const regras = {
    nome: (c) => c.value.trim().length >= 2,
    email: (c) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.value.trim()),
    interesse: (c) => c.value !== '',
    mensagem: (c) => c.value.trim().length >= 5,
    aceite: (c) => c.checked
  };
  const checar = (id) => {
    const c = document.getElementById(id);
    const ok = regras[id](c);
    c.setAttribute('aria-invalid', String(!ok));
    document.getElementById('erro-' + id).hidden = ok;
    return ok;
  };
  Object.keys(regras).forEach((id) => {
    const c = document.getElementById(id);
    const ev = c.type === 'checkbox' || c.tagName === 'SELECT' ? 'change' : 'input';
    c.addEventListener(ev, () => { if (c.getAttribute('aria-invalid') === 'true') checar(id); });
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = ''; status.className = 'status';
    const invalidos = Object.keys(regras).filter((id) => !checar(id));
    if (invalidos.length) {
      document.getElementById(invalidos[0]).focus();
      status.textContent = invalidos.length === 1 ? 'Falta corrigir 1 campo.' : 'Faltam corrigir ' + invalidos.length + ' campos.';
      status.classList.add('falha');
      return;
    }
    const destino = form.getAttribute('action');
    const botao = form.querySelector('button[type=submit]');
    botao.disabled = true; botao.textContent = 'Enviando…';
    try {
      if (!destino) throw new Error('sem destino');
      const r = await fetch(destino, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error('falha');
      form.reset();
      status.textContent = 'Mensagem enviada. Obrigada pelo contato! Respondo em breve.';
      status.classList.add('ok');
    } catch (err) {
      status.textContent = 'Não foi possível enviar agora. Tente de novo em alguns minutos.';
      status.classList.add('falha');
    } finally {
      botao.disabled = false; botao.textContent = 'Enviar mensagem';
    }
  });

  }

  if (window.VLibras) { try { new window.VLibras.Widget('https://vlibras.gov.br/app'); } catch (e) {} }

  if (location.hostname.endsWith('github.io')) {
    const g = document.createElement('script');
    g.async = true;
    g.src = 'https://gc.zgo.at/count.js';
    g.dataset.goatcounter = 'https://marciadosangeles.goatcounter.com/count';
    document.body.appendChild(g);

    const contador = document.getElementById('contador-visitas');
    if (contador) {
      fetch('https://marciadosangeles.goatcounter.com/counter/' + encodeURIComponent('/empodera-ds/') + '.json')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!d || !d.count) return;
          contador.textContent = String(d.count).replace(/,/g, '.') + ' visitas à página inicial';
          contador.hidden = false;
        })
        .catch(() => {});
    }
  }
}
