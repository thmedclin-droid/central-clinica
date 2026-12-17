(function () {
  "use strict";
  var ferramentas = self.FERRAMENTAS || [];
  var secoes = self.SECOES || {};
  var lista = document.getElementById("lista");
  var vazio = document.getElementById("vazio");
  var busca = document.getElementById("busca");

  function normalizar(t) {
    return String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function el(tag, classe, texto) {
    var n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto != null) n.textContent = texto;
    return n;
  }

  function cartao(f) {
    var disponivel = f.status === "disponivel";
    var c = el(disponivel ? "a" : "div", "cartao" + (disponivel ? "" : " cartao-inativo"));
    if (disponivel) { c.href = "ferramentas/" + f.id + "/index.html"; c.target = "_blank"; c.rel = "noopener"; } // nova aba: o que está preenchido em outra ferramenta não se perde
    c.appendChild(el("span", "finalidade", f.finalidade));
    c.appendChild(el("h3", null, f.titulo));
    c.appendChild(el("p", null, f.descricao));
    c.appendChild(el("span", "acao", disponivel ? "Abrir" : "Em preparação"));
    return c;
  }

  function desenhar() {
    var termo = normalizar(busca.value.trim());
    var grupos = {};
    var ordem = [];
    ferramentas.forEach(function (f) {
      var alvo = normalizar([f.titulo, f.descricao, f.especialidade, f.secao || "", f.finalidade].join(" "));
      if (termo && alvo.indexOf(termo) === -1) return;
      if (!grupos[f.especialidade]) { grupos[f.especialidade] = []; ordem.push(f.especialidade); }
      grupos[f.especialidade].push(f);
    });
    ordem.sort(function (a, b) { return a.localeCompare(b, "pt-BR"); });

    lista.textContent = "";
    ordem.forEach(function (esp) {
      var secao = el("section", "grupo");
      secao.appendChild(el("h2", null, esp));
      // subseções na ordem de SECOES; cartões sem secao vêm antes, sem título
      var ord = secoes[esp] || [], subs = {}, nomes = [];
      grupos[esp].forEach(function (f) { var k = f.secao || ""; if (!subs[k]) { subs[k] = []; nomes.push(k); } subs[k].push(f); });
      nomes.sort(function (a, b) { var ia = a ? (ord.indexOf(a) === -1 ? ord.length : ord.indexOf(a)) : -1, ib = b ? (ord.indexOf(b) === -1 ? ord.length : ord.indexOf(b)) : -1; return ia - ib; });
      nomes.forEach(function (k) {
        if (k) secao.appendChild(el("h3", "subsecao", k));
        var grade = el("div", "grade");
        subs[k].forEach(function (f) { grade.appendChild(cartao(f)); });
        secao.appendChild(grade);
      });
      lista.appendChild(secao);
    });
    vazio.hidden = ordem.length > 0;
  }

  busca.addEventListener("input", desenhar);
  desenhar();

  var estado = document.getElementById("estado-rede");
  function rede() { estado.hidden = navigator.onLine; }
  window.addEventListener("online", rede);
  window.addEventListener("offline", rede);
  rede();

  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("sw.js");
  }
})();
