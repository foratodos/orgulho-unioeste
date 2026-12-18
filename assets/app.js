(function () {
  "use strict";

  var cfg = window.SITE_CONFIG || {};
  var posts = Array.isArray(window.POSTS) ? window.POSTS : [];
  var depoimentos = Array.isArray(window.DEPOIMENTOS) ? window.DEPOIMENTOS : [];

  var formatadorData = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });

  /* ---------- Utilidades ---------- */

  function anexar(pai, filho) {
    if (filho === undefined || filho === null || filho === false) return;
    pai.append(filho.nodeType ? filho : document.createTextNode(String(filho)));
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var valor = attrs[key];
        if (valor === undefined || valor === null || valor === false) return;
        if (key === "class") node.className = valor;
        else if (key === "text") node.textContent = valor;
        else if (valor === true) node.setAttribute(key, "");
        else node.setAttribute(key, String(valor));
      });
    }
    if (Array.isArray(children)) {
      children.forEach(function (child) { anexar(node, child); });
    } else if (children !== undefined) {
      anexar(node, children);
    }
    return node;
  }

  function slug(texto) {
    return String(texto)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "publicacao";
  }

  function urlSegura(url) {
    if (typeof url !== "string") return "";
    var u = url.trim();
    if (!u) return "";
    if (/^(https?:|mailto:)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return ""; // bloqueia javascript:, data: etc.
    return u; // caminho relativo (ex.: docs/arquivo.pdf, politica.html, #ancora)
  }

  function linkExterno(rotulo, url, classe) {
    var seguro = urlSegura(url);
    if (!seguro) return null;
    var externo = /^https?:/i.test(seguro);
    var a = el("a", {
      class: classe || "link-externo",
      href: seguro,
      text: rotulo || seguro
    });
    if (externo) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    return a;
  }

  function formatarData(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
    if (!m) return String(iso || "");
    var data = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return formatadorData.format(data);
  }

  function postsOrdenados() {
    return posts
      .filter(function (p) { return p && typeof p === "object"; })
      .slice()
      .sort(function (a, b) {
        return String(b.data || "").localeCompare(String(a.data || ""));
      });
  }

  function urlBase() {
    var custom = String(cfg.urlPublica || "").trim();
    if (custom) return custom;
    return window.location.href.split("#")[0];
  }

  /* ---------- Compartilhar ---------- */

  async function copiarTexto(texto) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(texto);
        return true;
      }
      var ta = document.createElement("textarea");
      ta.value = texto;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      document.body.append(ta);
      ta.select();
      var ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (erro) {
      return false;
    }
  }

  function criarBarraCompartilhar(url, texto) {
    var barra = el("div", { class: "share-bar" });
    barra.append(el("span", { class: "share-label", text: "Compartilhar:" }));

    var redes = [
      {
        nome: "WhatsApp",
        href: "https://wa.me/?text=" + encodeURIComponent(texto + " " + url)
      },
      {
        nome: "X",
        href: "https://twitter.com/intent/tweet?text=" + encodeURIComponent(texto) +
          "&url=" + encodeURIComponent(url)
      },
      {
        nome: "Telegram",
        href: "https://t.me/share/url?url=" + encodeURIComponent(url) +
          "&text=" + encodeURIComponent(texto)
      }
    ];

    redes.forEach(function (rede) {
      barra.append(el("a", {
        class: "share-btn",
        href: rede.href,
        target: "_blank",
        rel: "noopener noreferrer",
        text: rede.nome,
        "aria-label": "Compartilhar pelo " + rede.nome + " (abre em nova aba)"
      }));
    });

    var copiar = el("button", { type: "button", class: "share-btn", text: "Copiar link" });
    copiar.addEventListener("click", async function () {
      var original = copiar.textContent;
      var ok = await copiarTexto(url);
      copiar.textContent = ok ? "Link copiado!" : "Não foi possível copiar";
      if (!ok) window.prompt("Copie o link:", url);
      window.setTimeout(function () { copiar.textContent = original; }, 2500);
    });
    barra.append(copiar);

    if (typeof navigator.share === "function") {
      var nativo = el("button", { type: "button", class: "share-btn", text: "Mais opções" });
      nativo.addEventListener("click", function () {
        navigator.share({
          title: cfg.tituloCompartilhamento || document.title,
          text: texto,
          url: url
        }).catch(function () {});
      });
      barra.append(nativo);
    }

    return barra;
  }

  function renderCompartilhamentoTopo() {
    var box = document.querySelector("#compartilhar-topo");
    if (!box) return;
    box.replaceChildren();
    var texto = cfg.textoCompartilhamento ||
      "Transparência e apuração sobre a UNIOESTE: fatos, documentos e mobilização.";
    box.append(criarBarraCompartilhar(urlBase(), texto));
  }

  /* ---------- Vídeos ---------- */

  function renderVideo(v) {
    if (!v || typeof v !== "object") return null;
    var wrap = el("div", { class: "video-item" });

    var ytId = v.youtube ? String(v.youtube).replace(/[^a-zA-Z0-9_-]/g, "") : "";
    if (ytId) {
      var box = el("div", { class: "video-facade" });
      var btn = el("button", {
        type: "button",
        class: "video-btn",
        "aria-label": "Assistir vídeo" + (v.titulo ? ": " + v.titulo : "")
      });
      btn.append(el("span", { class: "video-play", "aria-hidden": "true", text: "▶" }));
      btn.append(el("span", { class: "video-titulo", text: v.titulo || "Assistir vídeo" }));
      btn.addEventListener("click", function () {
        var iframe = el("iframe", {
          class: "video-frame",
          src: "https://www.youtube-nocookie.com/embed/" + ytId + "?autoplay=1&rel=0",
          title: v.titulo || "Vídeo",
          allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
          allowfullscreen: true,
          loading: "lazy",
          referrerpolicy: "strict-origin-when-cross-origin"
        });
        box.replaceChildren(iframe);
        iframe.focus();
      });
      box.append(btn);
      wrap.append(box);
      return wrap;
    }

    var arquivo = v.arquivo ? urlSegura(v.arquivo) : "";
    if (arquivo) {
      wrap.append(el("video", {
        class: "video-player",
        src: arquivo,
        controls: true,
        preload: "none"
      }));
      if (v.titulo) wrap.append(el("p", { class: "video-caption", text: v.titulo }));
      return wrap;
    }

    var url = v.url ? urlSegura(v.url) : "";
    if (url) {
      var a = linkExterno("Assistir: " + (v.titulo || "vídeo"), url);
      if (a) wrap.append(a);
      return wrap.childNodes.length ? wrap : null;
    }

    return null;
  }

  /* ---------- Publicações ---------- */

  function blocoAnexos(titulo, itens) {
    var validos = itens.filter(Boolean);
    if (!validos.length) return null;
    var secao = el("div", { class: "post-anexos" });
    anexar(secao, el("h4", { class: "anexos-titulo", text: titulo }));
    var lista = el("ul", { class: "anexos-lista" });
    validos.forEach(function (item) {
      var li = el("li");
      anexar(li, item);
      lista.append(li);
    });
    anexar(secao, lista);
    return secao;
  }

  function renderPost(post) {
    var id = slug(post.id || post.titulo || "publicacao");
    var article = el("article", { class: "post card", id: "post-" + id });

    var meta = el("div", { class: "post-meta" });
    if (post.categoria) anexar(meta, el("span", { class: "chip", text: post.categoria }));
    if (post.data) {
      anexar(meta, el("time", { datetime: post.data, text: formatarData(post.data) }));
    }
    anexar(article, meta);

    anexar(article, el("h3", { class: "post-titulo", text: post.titulo || "Publicação" }));
    if (post.resumo) anexar(article, el("p", { class: "post-resumo", text: post.resumo }));

    if (Array.isArray(post.texto)) {
      post.texto.forEach(function (paragrafo) {
        if (typeof paragrafo === "string" && paragrafo.trim()) {
          anexar(article, el("p", { class: "post-texto", text: paragrafo }));
        }
      });
    } else if (typeof post.texto === "string" && post.texto.trim()) {
      anexar(article, el("p", { class: "post-texto", text: post.texto }));
    }

    var links = (Array.isArray(post.links) ? post.links : [])
      .map(function (l) { return l ? linkExterno(l.rotulo || l.url, l.url) : null; });
    var blocoLinks = blocoAnexos("Links", links);
    if (blocoLinks) article.append(blocoLinks);

    var docs = (Array.isArray(post.documentos) ? post.documentos : [])
      .map(function (d) { return d ? linkExterno(d.rotulo || "Documento", d.url) : null; });
    var blocoDocs = blocoAnexos("Documentos", docs);
    if (blocoDocs) article.append(blocoDocs);

    var videos = (Array.isArray(post.videos) ? post.videos : [])
      .map(renderVideo)
      .filter(Boolean);
    if (videos.length) {
      var secaoVideos = el("div", { class: "post-anexos" });
      anexar(secaoVideos, el("h4", { class: "anexos-titulo", text: "Vídeos" }));
      var listaVideos = el("div", { class: "video-lista" });
      videos.forEach(function (v) { listaVideos.append(v); });
      secaoVideos.append(listaVideos);
      article.append(secaoVideos);
    }

    var share = el("div", { class: "post-share" });
    share.append(criarBarraCompartilhar(
      urlBase() + "#post-" + id,
      (post.titulo || "Publicação") + " · " + (cfg.tituloCompartilhamento || "Orguho de ser UNIOESTE")
    ));
    article.append(share);

    return article;
  }

  function renderPosts() {
    var container = document.querySelector("#lista-posts");
    if (!container) return;
    container.replaceChildren();
    var ordenados = postsOrdenados();
    if (!ordenados.length) {
      container.append(el("p", { class: "vazio", text: "Nenhuma publicação ainda." }));
      return;
    }
    ordenados.forEach(function (post) {
      container.append(renderPost(post));
    });
  }

  /* ---------- Acervo ---------- */

  function renderAcervo() {
    var container = document.querySelector("#lista-acervo");
    if (!container) return;
    container.replaceChildren();

    var itens = [];
    postsOrdenados().forEach(function (post) {
      var origem = post.titulo || "Publicação";

      (Array.isArray(post.documentos) ? post.documentos : []).forEach(function (d) {
        var u = d ? urlSegura(d.url) : "";
        if (u) itens.push({ tipo: "Documento", classe: "tipo-doc", rotulo: d.rotulo || "Documento", url: u, origem: origem });
      });

      (Array.isArray(post.links) ? post.links : []).forEach(function (l) {
        var u = l ? urlSegura(l.url) : "";
        if (u) itens.push({ tipo: "Link", classe: "tipo-link", rotulo: l.rotulo || u, url: u, origem: origem });
      });

      (Array.isArray(post.videos) ? post.videos : []).forEach(function (v) {
        if (!v) return;
        var u = "";
        if (v.youtube) {
          var ytId = String(v.youtube).replace(/[^a-zA-Z0-9_-]/g, "");
          if (ytId) u = "https://www.youtube.com/watch?v=" + ytId;
        } else if (v.arquivo) {
          u = urlSegura(v.arquivo);
        } else if (v.url) {
          u = urlSegura(v.url);
        }
        if (u) itens.push({ tipo: "Vídeo", classe: "tipo-video", rotulo: v.titulo || "Vídeo", url: u, origem: origem });
      });
    });

    if (!itens.length) {
      container.append(el("p", { class: "vazio", text: "Os documentos, links e vídeos citados nas apurações aparecerão aqui." }));
      return;
    }

    var lista = el("ul", { class: "acervo-lista" });
    itens.forEach(function (item) {
      var li = el("li", { class: "acervo-item" });
      anexar(li, el("span", { class: "tipo " + item.classe, text: item.tipo }));
      anexar(li, linkExterno(item.rotulo, item.url));
      anexar(li, el("span", { class: "acervo-origem", text: "em “" + item.origem + "”" }));
      lista.append(li);
    });
    container.append(lista);
  }

  /* ---------- Abaixo-assinado ---------- */

  function configSupabase() {
    var url = String(cfg.supabaseUrl || "").trim().replace(/\/+$/, "");
    var key = String(cfg.supabaseAnonKey || "").trim();
    return {
      url: url,
      key: key,
      ativo: /^https?:\/\//i.test(url) && key.length > 20
    };
  }

  async function chamarRpc(sb, funcao, corpo) {
    var resposta = await fetch(sb.url + "/rest/v1/rpc/" + funcao, {
      method: "POST",
      headers: {
        "apikey": sb.key,
        "Authorization": "Bearer " + sb.key,
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(corpo || {})
    });
    if (!resposta.ok) {
      var detalhe = "";
      try { detalhe = await resposta.text(); } catch (erro) {}
      throw new Error("RPC " + funcao + " falhou (" + resposta.status + ")" + (detalhe ? ": " + detalhe : ""));
    }
    return resposta.json();
  }

  function textoTotal(n) {
    n = Number(n) || 0;
    if (n === 0) return "Nenhuma assinatura ainda. Seja a primeira pessoa!";
    if (n === 1) return "1 assinatura registrada";
    return n.toLocaleString("pt-BR") + " assinaturas registradas";
  }

  var ROTULOS_VINCULO = {
    "Estudante": "Estudantes",
    "Docente": "Docentes",
    "Servidor(a) técnico-administrativo(a)": "Servidores(as)",
    "Comunidade externa": "Comunidade externa",
    "Prefiro não informar": "Não informaram"
  };

  function renderResumoVinculos(container, porVinculo) {
    container.replaceChildren();
    if (!porVinculo || typeof porVinculo !== "object") return;

    var entradas = Object.keys(porVinculo)
      .filter(function (chave) { return Number(porVinculo[chave]) > 0; })
      .sort(function (a, b) { return Number(porVinculo[b]) - Number(porVinculo[a]); });
    if (!entradas.length) return;

    container.append(el("p", { class: "peticao-resumo-titulo", text: "Quem já assinou" }));
    var lista = el("ul", { class: "peticao-chips" });
    entradas.forEach(function (chave) {
      var rotulo = ROTULOS_VINCULO[chave] || chave;
      lista.append(el("li", {
        class: "peticao-chip",
        text: rotulo + ": " + Number(porVinculo[chave]).toLocaleString("pt-BR")
      }));
    });
    container.append(lista);
  }

  async function carregarEstatisticas(sb, totalEl, resumoEl) {
    try {
      var dados = await chamarRpc(sb, "estatisticas_peticao", {});
      totalEl.textContent = textoTotal(dados && dados.total);
      renderResumoVinculos(resumoEl, dados && dados.por_vinculo);
    } catch (erro) {
      if (totalEl.textContent === "Carregando assinaturas...") {
        totalEl.textContent = "Contador indisponível no momento.";
      }
    }
  }

  function mensagemErroPeticao(codigo) {
    if (codigo === "consentimento") return "É necessário autorizar o registro para assinar.";
    if (codigo === "nome") return "Informe um nome válido (de 2 a 120 caracteres).";
    if (codigo === "email") return "Informe um e-mail válido.";
    return "Não foi possível registrar sua assinatura. Verifique os dados e tente novamente.";
  }

  function criarCampoPeticao(rotulo, controle, ajuda) {
    var grupo = el("div", { class: "campo" });
    grupo.append(el("label", { for: controle.id, text: rotulo }));
    grupo.append(controle);
    if (ajuda) grupo.append(el("span", { class: "campo-ajuda", text: ajuda }));
    return grupo;
  }

  function renderAbaixoAssinadoDinamico(box, sb) {
    box.replaceChildren();
    box.classList.add("peticao");

    var totalEl = el("p", { class: "contador", text: "Carregando assinaturas..." });
    var resumoEl = el("div", { class: "peticao-resumo", "aria-live": "polite" });
    var topo = el("div", { class: "peticao-topo" });
    topo.append(totalEl, resumoEl);
    box.append(topo);

    var form = el("form", { class: "peticao-form", novalidate: true });

    // Campo-armadilha para robôs (invisível para pessoas)
    var honeypot = el("div", { class: "hp-campo", "aria-hidden": "true" });
    honeypot.append(el("label", { for: "peticao-website", text: "Não preencha este campo" }));
    var hpInput = el("input", {
      type: "text", id: "peticao-website", name: "website", tabindex: "-1", autocomplete: "off"
    });
    honeypot.append(hpInput);
    form.append(honeypot);

    var nomeInput = el("input", {
      type: "text", id: "peticao-nome", name: "nome", required: true,
      maxlength: "120", autocomplete: "name", placeholder: "Seu nome"
    });
    form.append(criarCampoPeticao(
      "Nome completo",
      nomeInput,
      "O nome não aparece no site; ele consta apenas no documento da petição entregue às autoridades."
    ));

    var emailInput = el("input", {
      type: "email", id: "peticao-email", name: "email", required: true,
      maxlength: "254", autocomplete: "email", inputmode: "email", placeholder: "voce@exemplo.com"
    });
    form.append(criarCampoPeticao(
      "E-mail",
      emailInput,
      "Usado apenas para impedir assinaturas duplicadas. Não é exibido e não é armazenado em texto legível."
    ));

    var vinculoSelect = el("select", { id: "peticao-vinculo", name: "vinculo" });
    vinculoSelect.append(el("option", { value: "", text: "Selecione (opcional)" }));
    ["Estudante", "Docente", "Servidor(a) técnico-administrativo(a)", "Comunidade externa", "Prefiro não informar"].forEach(function (v) {
      vinculoSelect.append(el("option", { value: v, text: v }));
    });

    var campusSelect = el("select", { id: "peticao-campus", name: "campus" });
    campusSelect.append(el("option", { value: "", text: "Selecione (opcional)" }));
    ["Cascavel", "Foz do Iguaçu", "Francisco Beltrão", "Marechal Cândido Rondon", "Toledo", "Prefiro não informar"].forEach(function (c) {
      campusSelect.append(el("option", { value: c, text: c }));
    });

    var grade = el("div", { class: "form-grade" });
    grade.append(criarCampoPeticao("Vínculo com a universidade", vinculoSelect));
    grade.append(criarCampoPeticao("Campus", campusSelect));
    form.append(grade);

    var consent = el("input", {
      type: "checkbox", id: "peticao-consentimento", name: "consentimento", required: true
    });
    var consentLabel = el("label", { class: "checkbox", for: "peticao-consentimento" });
    consentLabel.append(consent);
    var consentTexto = el("span", { class: "checkbox-texto" });
    anexar(consentTexto, "Autorizo o registro do meu nome, vínculo e campus nesta petição, nos termos da ");
    anexar(consentTexto, el("a", { href: "politica.html#privacidade", text: "política de privacidade" }));
    anexar(consentTexto, ". O e-mail será usado apenas para evitar duplicidade.");
    consentLabel.append(consentTexto);
    form.append(consentLabel);

    var botao = el("button", { type: "submit", class: "btn btn-primario", text: "Assinar agora" });
    var acoes = el("div", { class: "peticao-acoes" });
    acoes.append(botao);
    form.append(acoes);

    var status = el("p", { class: "peticao-status", role: "status", "aria-live": "polite" });
    form.append(status);

    form.addEventListener("submit", async function (evento) {
      evento.preventDefault();
      status.textContent = "";
      status.className = "peticao-status";

      if (hpInput.value.trim() !== "") {
        status.textContent = "Assinatura registrada. Obrigado(a) por participar!";
        status.classList.add("ok");
        form.reset();
        return;
      }

      var nome = nomeInput.value.trim().replace(/\s+/g, " ");
      var email = emailInput.value.trim();
      var vinculo = vinculoSelect.value || "Prefiro não informar";
      var campus = campusSelect.value || "Prefiro não informar";

      if (nome.length < 2) {
        status.textContent = "Informe seu nome.";
        status.classList.add("erro");
        nomeInput.focus();
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.textContent = "Informe um e-mail válido.";
        status.classList.add("erro");
        emailInput.focus();
        return;
      }
      if (!consent.checked) {
        status.textContent = "É necessário autorizar o registro para assinar.";
        status.classList.add("erro");
        consent.focus();
        return;
      }

      botao.disabled = true;
      botao.textContent = "Enviando...";
      try {
        var resp = await chamarRpc(sb, "assinar_peticao", {
          p_nome: nome,
          p_email: email,
          p_vinculo: vinculo,
          p_campus: campus,
          p_consentimento: true
        });
        if (resp && resp.ok) {
          if (resp.duplicado) {
            status.textContent = "Este e-mail já registrou uma assinatura. Obrigado(a)!";
            status.classList.add("aviso");
          } else {
            status.textContent = "Assinatura registrada. Obrigado(a) por participar!";
            status.classList.add("ok");
            form.reset();
          }
          if (typeof resp.total === "number") {
            totalEl.textContent = textoTotal(resp.total);
          }
          carregarEstatisticas(sb, totalEl, resumoEl);
        } else {
          status.textContent = mensagemErroPeticao(resp && resp.erro);
          status.classList.add("erro");
        }
      } catch (erro) {
        status.textContent = "Não foi possível registrar sua assinatura agora. Tente novamente em instantes.";
        status.classList.add("erro");
      } finally {
        botao.disabled = false;
        botao.textContent = "Assinar agora";
      }
    });

    box.append(form);
    carregarEstatisticas(sb, totalEl, resumoEl);
  }

  function renderAbaixoAssinado() {
    var box = document.querySelector("#bloco-assinatura");
    if (!box) return;
    box.replaceChildren();
    box.classList.remove("peticao");

    var sb = configSupabase();
    if (sb.ativo) {
      renderAbaixoAssinadoDinamico(box, sb);
      return;
    }

    var url = urlSegura(cfg.urlAbaixoAssinado || "");
    var total = Number(cfg.assinaturasAtuais) || 0;

    if (total > 0) {
      box.append(el("p", {
        class: "contador",
        text: total.toLocaleString("pt-BR") + (total === 1 ? " assinatura registrada" : " assinaturas registradas")
      }));
    }

    if (url) {
      var externo = /^https?:/i.test(url);
      var link = el("a", {
        class: "btn btn-primario",
        href: url,
        text: "Assinar o abaixo-assinado"
      });
      if (externo) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      box.append(link);
      box.append(el("p", {
        class: "nota",
        text: "Ao assinar, você será direcionado(a) a um formulário externo. Informe apenas os dados necessários e leia o aviso de privacidade do formulário."
      }));
    } else {
      box.append(el("p", {
        class: "nota",
        text: "Em breve: o formulário de assinaturas está sendo configurado."
      }));
    }
  }

  /* ---------- Depoimentos ---------- */

  function renderDepoimentoCta() {
    var box = document.querySelector("#bloco-envio-depoimento");
    if (!box) return;
    box.replaceChildren();

    var url = urlSegura(cfg.urlEnvioDepoimento || "");
    if (url) {
      var externo = /^https?:/i.test(url);
      var botao = el("a", {
        class: "btn btn-primario",
        href: url,
        text: "Enviar depoimento anônimo"
      });
      if (externo) {
        botao.target = "_blank";
        botao.rel = "noopener noreferrer";
      }
      box.append(botao);
      box.append(el("p", {
        class: "nota",
        text: "O envio é feito por um formulário externo. Não inclua dados pessoais de terceiros nem informações que identifiquem você sem necessidade. Todo depoimento passa por moderação antes de ser publicado."
      }));
    } else {
      box.append(el("p", {
        class: "nota",
        text: "Em breve: o canal para envio de depoimentos está sendo configurado."
      }));
    }
  }

  function renderDepoimentos() {
    var container = document.querySelector("#lista-depoimentos");
    if (!container) return;
    container.replaceChildren();

    var validos = depoimentos.filter(function (d) {
      return d && typeof d.texto === "string" && d.texto.trim();
    });

    if (!validos.length) {
      container.append(el("p", {
        class: "vazio",
        text: "Nenhum depoimento publicado ainda. Os envios passam por moderação antes da publicação."
      }));
      return;
    }

    validos.forEach(function (d) {
      var figura = el("figure", { class: "depoimento card" });
      figura.append(el("blockquote", { text: d.texto }));

      var legenda = el("figcaption");
      anexar(legenda, el("span", { class: "depoimento-autor", text: d.autor || "Anônimo(a)" }));
      if (d.curso) anexar(legenda, el("span", { text: d.curso }));
      if (d.data) anexar(legenda, el("time", { datetime: d.data, text: formatarData(d.data) }));
      figura.append(legenda);

      container.append(figura);
    });
  }

  /* ---------- Contato e inicialização ---------- */

  function renderContatos() {
    var email = String(cfg.emailContato || "").trim();
    var valido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    document.querySelectorAll("[data-contato]").forEach(function (node) {
      node.replaceChildren();
      if (!valido) return;
      anexar(node, "Contato: ");
      anexar(node, el("a", { href: "mailto:" + email, text: email }));
    });
  }

  function iniciar() {
    var ano = document.querySelector("#ano-atual");
    if (ano) ano.textContent = String(new Date().getFullYear());

    renderContatos();
    renderCompartilhamentoTopo();
    renderPosts();
    renderAcervo();
    renderAbaixoAssinado();
    renderDepoimentoCta();
    renderDepoimentos();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
