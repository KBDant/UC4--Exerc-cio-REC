// Classe Produto
class Produto {
  constructor(nome, preco, categoria) {
    this.nome = nome.trim();

    // normaliza vírgula para ponto e tenta converter
    const normalizado = String(preco).replace(",", ".").trim();
    const valor = parseFloat(normalizado);

    if (isNaN(valor) || valor <= 0) {
      throw new Error("Preço inválido ou não maior que zero");
    }

    // fixa duas casas decimais
    this.preco = valor.toFixed(2);
    this.categoria = categoria.trim();
  }
}

// Classe ProdutoManager
class ProdutoManager {
  constructor() {
    this.produtos = JSON.parse(localStorage.getItem("produtos")) || [];
    this.listaProdutos = document.getElementById("listaProdutos");
    this.vazioEl = document.getElementById("vazio");
    this.listarProdutos();
  }

  adicionarProduto(produto) {
    this.produtos.push(produto);
    this.salvar();
    this.listarProdutos();
  }

  removerProduto(index) {
    if (index < 0 || index >= this.produtos.length) return;
    this.produtos.splice(index, 1);
    this.salvar();
    this.listarProdutos();
  }

  listarProdutos() {
    this.listaProdutos.innerHTML = "";
    if (this.produtos.length === 0) {
      if (this.vazioEl) this.vazioEl.style.display = "block";
      return;
    }
    if (this.vazioEl) this.vazioEl.style.display = "none";

    this.produtos.forEach((produto, index) => {
      const li = document.createElement("li");

      const info = document.createElement("div");
      info.className = "info";
      info.innerHTML = `
        <div><strong>${escapeHTML(produto.nome)}</strong> - R$ ${escapeHTML(produto.preco)}</div>
        <div class="categoria-badge">${escapeHTML(produto.categoria)}</div>
      `;

      const btn = document.createElement("button");
      btn.className = "remover";
      btn.setAttribute("aria-label", "Remover produto");
      btn.textContent = "X";
      btn.addEventListener("click", () => this.removerProduto(index));

      li.appendChild(info);
      li.appendChild(btn);
      this.listaProdutos.appendChild(li);
    });
  }

  salvar() {
    localStorage.setItem("produtos", JSON.stringify(this.produtos));
  }
}

// escape básico para evitar injeção visual
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// instancia o gerenciador
const gerenciador = new ProdutoManager();

// referências de erro
const errorNome = document.getElementById("error-nome");
const errorPreco = document.getElementById("error-preco");
const errorCategoria = document.getElementById("error-categoria");

function limparErros() {
  errorNome.textContent = "";
  errorPreco.textContent = "";
  errorCategoria.textContent = "";
}

// limpa erro ao digitar
["nome", "preco", "categoria"].forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener("input", () => {
    document.getElementById(`error-${id}`).textContent = "";
  });
});

// captura do formulário com validação
document.getElementById("produtoForm").addEventListener("submit", (e) => {
  e.preventDefault();
  limparErros();

  const nome = document.getElementById("nome").value;
  const preco = document.getElementById("preco").value;
  const categoria = document.getElementById("categoria").value;

  let temErro = false;

  if (!nome.trim()) {
    errorNome.textContent = "Nome do produto obrigatório.";
    temErro = true;
  }
  if (!preco.trim()) {
    errorPreco.textContent = "Preço obrigatório.";
    temErro = true;
  }
  if (!categoria.trim()) {
    errorCategoria.textContent = "Categoria obrigatória.";
    temErro = true;
  }

  if (temErro) return;

  try {
    const produto = new Produto(nome, preco, categoria);
    gerenciador.adicionarProduto(produto);
    e.target.reset();
    document.getElementById("nome").focus();
  } catch (err) {
    errorPreco.textContent = "Preço inválido. O número deve ser maior que zero ( 0 ) .";
  }
});
