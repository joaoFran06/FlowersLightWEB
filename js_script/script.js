// ===== Menu mobile =====
const menuBotao = document.querySelector(".menu-botao");
const menu = document.querySelector("#menu");

function alternarMenu(abrir) {
  menu.classList.toggle("aberto", abrir);
  menuBotao.setAttribute("aria-expanded", String(abrir));
  menuBotao.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
}

menuBotao.addEventListener("click", () => {
  alternarMenu(!menu.classList.contains("aberto"));
});

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && menu.classList.contains("aberto")) {
    alternarMenu(false);
    menuBotao.focus();
  }
});

window.matchMedia("(min-width: 860px)").addEventListener("change", () => alternarMenu(false));

// ===== Rolagem suave =====
const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function rolarAte(secao) {
  secao.setAttribute("tabindex", "-1");
  secao.focus({ preventScroll: true });
  secao.scrollIntoView({ behavior: reduzirMovimento ? "auto" : "smooth" });
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (evento) => {
    const destino = document.querySelector(link.getAttribute("href"));
    if (!destino) return;
    evento.preventDefault();
    alternarMenu(false);
    rolarAte(destino);
  });
});

// ===== Link ativo conforme a rolagem =====
const linksMenu = document.querySelectorAll(".menu-link");
const secoes = [...linksMenu].map((link) => document.querySelector(link.getAttribute("href")));

function atualizarLinkAtivo() {
  let atual = secoes[0];

  secoes.forEach((secao) => {
    if (secao.getBoundingClientRect().top <= window.innerHeight * 0.4) atual = secao;
  });

  const fimDaPagina = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  if (fimDaPagina) atual = secoes[secoes.length - 1];

  linksMenu.forEach((link) => {
    link.classList.toggle("ativo", link.getAttribute("href") === "#" + atual.id);
  });
}

window.addEventListener("scroll", atualizarLinkAtivo, { passive: true });
atualizarLinkAtivo();

// ===== Filtros do catálogo =====
const filtros = document.querySelectorAll(".filtro");
const cards = document.querySelectorAll(".card");

filtros.forEach((filtro) => {
  filtro.addEventListener("click", () => {
    const categoria = filtro.dataset.filtro;

    filtros.forEach((item) => {
      const selecionado = item === filtro;
      item.classList.toggle("ativo", selecionado);
      item.setAttribute("aria-pressed", String(selecionado));
    });

    cards.forEach((card) => {
      card.hidden = categoria !== "todos" && card.dataset.categoria !== categoria;
    });
  });
});

// ===== Modal de detalhes =====
const modal = document.querySelector("#modal");
let produtoSelecionado = "";

cards.forEach((card) => {
  card.addEventListener("click", () => {
    produtoSelecionado = card.querySelector(".card-titulo").textContent;
    document.querySelector("#modal-titulo").textContent = produtoSelecionado;
    document.querySelector("#modal-arte").textContent = card.querySelector(".card-arte").textContent;
    document.querySelector("#modal-tag").textContent = card.querySelector(".card-tag").textContent;
    document.querySelector("#modal-texto").textContent = card.dataset.detalhe;
    modal.showModal();
  });
});

document.querySelector(".modal-fechar").addEventListener("click", () => modal.close());

// Fecha ao clicar fora da caixa
modal.addEventListener("click", (evento) => {
  const area = modal.getBoundingClientRect();
  const fora =
    evento.clientX < area.left || evento.clientX > area.right ||
    evento.clientY < area.top || evento.clientY > area.bottom;
  if (evento.target === modal && fora) modal.close();
});

document.querySelector("#modal-interesse").addEventListener("click", () => {
  modal.close();
  const mensagem = document.querySelector("#mensagem");
  mensagem.value = `Olá! Tenho interesse em: ${produtoSelecionado}.`;
  rolarAte(document.querySelector("#contato"));
});

// ===== Validação do formulário =====
const formulario = document.querySelector("#formulario");
const retorno = document.querySelector("#retorno");

const regras = {
  nome: (valor) => (valor.length >= 2 ? "" : "Informe seu nome (mínimo de 2 letras)."),
  email: (valor) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor) ? "" : "Informe um e-mail válido."),
  mensagem: (valor) => (valor.length >= 10 ? "" : "Escreva pelo menos 10 caracteres.")
};

function validarCampo(id) {
  const campo = document.getElementById(id);
  const erro = regras[id](campo.value.trim());
  document.getElementById("erro-" + id).textContent = erro;
  campo.setAttribute("aria-invalid", String(Boolean(erro)));
  return !erro;
}

Object.keys(regras).forEach((id) => {
  document.getElementById(id).addEventListener("input", (evento) => {
    retorno.textContent = "";
    if (evento.target.getAttribute("aria-invalid") === "true") validarCampo(id);
  });
});

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  retorno.textContent = "";

  const invalidos = Object.keys(regras).filter((id) => !validarCampo(id));
  if (invalidos.length) {
    document.getElementById(invalidos[0]).focus();
    return;
  }

  const nome = document.getElementById("nome").value.trim();
  retorno.textContent = `✨ Tudo certo, ${nome}! Dados validados (demonstração: nada foi enviado).`;
  formulario.reset();
  Object.keys(regras).forEach((id) => document.getElementById(id).removeAttribute("aria-invalid"));
});

// ===== Ano automático no rodapé =====
document.querySelector("#ano").textContent = new Date().getFullYear();