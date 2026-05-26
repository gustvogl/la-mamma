// FRONT FUNCIONANDO
// Se o backend estiver no mesmo projeto Vercel, deixe:
const API_URL = "/api";

// Se o backend estiver separado, troque para algo assim:
// const API_URL = "https://seu-backend.vercel.app/api";

const menuBtn = document.getElementById("menuBtn");
const closeBtn = document.getElementById("closeBtn");
const mobileMenu = document.getElementById("mobileMenu");

const areaCategorias = document.getElementById("areaCategorias");
const listaProdutos = document.getElementById("listaProdutos");
const tituloCategoria = document.getElementById("tituloCategoria");
const statusApi = document.getElementById("statusApi");

let produtosPorCategoria = {};

const categoriasFallback = [
    { id: 1, nome: "Pizzas" },
    { id: 2, nome: "Lanches" },
    { id: 3, nome: "Bebidas" },
    { id: 4, nome: "Porções" },
    { id: 5, nome: "Sobremesas" }
];

const produtosFallback = [
    {
        id: 1,
        categoriaId: 1,
        nome: "Pizza Calabresa",
        descricao: "Molho artesanal, queijo, calabresa especial e cebola.",
        preco: 49.90,
        imagem: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=1200"
    },
    {
        id: 2,
        categoriaId: 1,
        nome: "Pizza Portuguesa",
        descricao: "Presunto, ovos, cebola, ervilha e muito queijo.",
        preco: 54.90,
        imagem: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1200"
    },
    {
        id: 3,
        categoriaId: 1,
        nome: "Frango Catupiry",
        descricao: "Frango temperado, catupiry cremoso e orégano.",
        preco: 57.90,
        imagem: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=1200"
    },
    {
        id: 4,
        categoriaId: 2,
        nome: "X-Burger",
        descricao: "Hambúrguer artesanal, queijo e molho especial.",
        preco: 24.90,
        imagem: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=1200"
    },
    {
        id: 5,
        categoriaId: 3,
        nome: "Coca-Cola 2L",
        descricao: "Refrigerante gelado para acompanhar sua pizza.",
        preco: 14.90,
        imagem: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=1200"
    },
    {
        id: 6,
        categoriaId: 4,
        nome: "Batata Frita",
        descricao: "Batata crocante com cheddar e bacon.",
        preco: 26.90,
        imagem: "https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?q=80&w=1200"
    },
    {
        id: 7,
        categoriaId: 5,
        nome: "Brownie",
        descricao: "Brownie de chocolate com calda.",
        preco: 18.90,
        imagem: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=1200"
    }
];

if (menuBtn && closeBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
        mobileMenu.style.right = "0";
    });

    closeBtn.addEventListener("click", () => {
        mobileMenu.style.right = "-100%";
    });

    document.querySelectorAll(".menu-link").forEach(link => {
        link.addEventListener("click", () => {
            mobileMenu.style.right = "-100%";
        });
    });
}

function criarChaveCategoria(nome) {
    return String(nome)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/ç/g, "c")
        .replace(/\s+/g, "")
        .trim();
}

function normalizarLista(resposta) {
    if (Array.isArray(resposta)) return resposta;
    if (Array.isArray(resposta.data)) return resposta.data;
    if (Array.isArray(resposta.rows)) return resposta.rows;
    if (Array.isArray(resposta.produtos)) return resposta.produtos;
    if (Array.isArray(resposta.categorias)) return resposta.categorias;
    return [];
}

function pegarCategoriaId(produto) {
    return produto.categoriaId ?? produto.categoria_id ?? produto.categoriaid;
}

async function buscarJSON(url) {
    const resposta = await fetch(url, {
        method: "GET",
        headers: { "Accept": "application/json" }
    });

    if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status} em ${url}`);
    }

    return resposta.json();
}

async function buscarDadosDoVercel() {
    listaProdutos.innerHTML = `
        <p class="col-span-3 text-center text-gray-500 font-bold">
            Carregando cardápio...
        </p>
    `;

    try {
        const categoriasResposta = await buscarJSON(`${API_URL}/categorias`);
        const produtosResposta = await buscarJSON(`${API_URL}/produtos`);

        const categorias = normalizarLista(categoriasResposta);
        const produtos = normalizarLista(produtosResposta);

        if (!categorias.length || !produtos.length) {
            throw new Error("API retornou vazio.");
        }

        statusApi.textContent = "Cardápio carregado pelo banco de dados.";
        montarCardapio(categorias, produtos);

    } catch (error) {
        console.warn("API não carregou. Usando dados locais para o front funcionar.", error);

        statusApi.textContent = "Modo demonstração: ajuste o API_URL no script.js para conectar ao seu backend.";
        montarCardapio(categoriasFallback, produtosFallback);
    }
}

function montarCardapio(categorias, produtos) {
    produtosPorCategoria = {};

    categorias.forEach(categoria => {
        const chave = criarChaveCategoria(categoria.nome);

        produtosPorCategoria[chave] = {
            id: categoria.id,
            titulo: categoria.nome,
            itens: produtos.filter(produto =>
                Number(pegarCategoriaId(produto)) === Number(categoria.id)
            )
        };
    });

    criarBotoesCategorias(categorias);

    const primeiraCategoria = criarChaveCategoria(categorias[0].nome);
    carregarCategoria(primeiraCategoria);
}

function criarBotoesCategorias(categorias) {
    areaCategorias.innerHTML = "";

    categorias.forEach((categoria, index) => {
        const chave = criarChaveCategoria(categoria.nome);

        const botao = document.createElement("button");

        botao.className = `
            categoria-btn px-6 py-3 rounded-full font-bold whitespace-nowrap shadow-md transition
            ${index === 0 ? "bg-primary text-white" : "bg-white hover:bg-primary hover:text-white"}
        `;

        botao.textContent = categoria.nome;
        botao.dataset.categoria = chave;

        botao.addEventListener("click", () => {
            document.querySelectorAll(".categoria-btn").forEach(btn => {
                btn.classList.remove("bg-primary", "text-white");
                btn.classList.add("bg-white");
            });

            botao.classList.add("bg-primary", "text-white");
            botao.classList.remove("bg-white");

            carregarCategoria(chave);
        });

        areaCategorias.appendChild(botao);
    });
}

function carregarCategoria(categoria) {
    const dados = produtosPorCategoria[categoria];

    if (!dados) {
        tituloCategoria.textContent = "Categoria não encontrada";
        listaProdutos.innerHTML = "";
        return;
    }

    tituloCategoria.textContent = dados.titulo;
    listaProdutos.innerHTML = "";

    if (!dados.itens.length) {
        listaProdutos.innerHTML = `
            <p class="col-span-3 text-center text-gray-500 font-bold">
                Nenhum produto encontrado nessa categoria.
            </p>
        `;
        return;
    }

    dados.itens.forEach(produto => {
        const precoFormatado = Number(produto.preco).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

        const imagemProduto = produto.imagem || "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=1200";

        listaProdutos.innerHTML += `
            <article class="bg-white rounded-[32px] shadow-lg border border-gray-100 overflow-hidden hover:-translate-y-2 hover:shadow-2xl transition duration-300">
                <div class="relative">
                    <img 
                        src="${imagemProduto}" 
                        alt="${produto.nome}" 
                        class="w-full h-[250px] object-cover"
                        loading="lazy"
                    >

                    <span class="absolute top-4 left-4 bg-white text-primary px-4 py-2 rounded-full font-black shadow">
                        ${precoFormatado}
                    </span>
                </div>

                <div class="p-6">
                    <h3 class="text-2xl font-black text-dark">
                        ${produto.nome}
                    </h3>

                    <p class="text-gray-500 mt-3 min-h-[50px]">
                        ${produto.descricao || "Produto delicioso da casa."}
                    </p>

                    <a 
                        href="https://wa.me/5515999999999?text=Olá! Tenho interesse em pedir: ${encodeURIComponent(produto.nome)}"
                        target="_blank"
                        class="block text-center mt-6 w-full bg-primary text-white px-5 py-4 rounded-2xl font-black hover:bg-red-700 hover:scale-105 transition"
                    >
                        Pedir agora
                    </a>
                </div>
            </article>
        `;
    });
}

buscarDadosDoVercel();
