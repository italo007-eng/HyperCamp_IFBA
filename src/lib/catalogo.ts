// Catálogo de personalização do HyperCamp.
// O id de cada item é "categoria:valor" e o valor é o que vai no avatar ou no visual do app.
// preco = 0 significa grátis para todo mundo. Itens que definem a aparência física
// (pele, cabelo, olhos) são sempre grátis: todo aluno precisa conseguir se representar.
// Este arquivo não importa nada para poder ser lido pelo script que gera o SQL da loja.

export type CategoriaAvatar = "roupa" | "calca" | "calcado" | "cabeca" | "rosto" | "pescoco" | "costas" | "mao" | "mascote";
export type CategoriaVisual = "fundo" | "tema" | "botoes" | "icones" | "fonte" | "efeito";
export type Categoria = CategoriaAvatar | CategoriaVisual;
export type Raridade = "comum" | "raro" | "epico" | "lendario";

export type ItemCatalogo = {
  id: string;
  categoria: Categoria;
  valor: string;
  nome: string;
  descricao: string;
  preco: number;
  raridade: Raridade;
  /** desconto em %, mostrado como oferta */
  promo?: number;
  /** usa a "cor do acessório" escolhida no editor */
  usaCor?: boolean;
};

export type Pacote = { id: string; nome: string; descricao: string; itens: string[]; desconto: number; raridade: Raridade };

type Def = [valor: string, nome: string, descricao: string, preco: number, raridade?: Raridade, extra?: { promo?: number; usaCor?: boolean }];

const def = (categoria: Categoria, lista: Def[]): ItemCatalogo[] =>
  lista.map(([valor, nome, descricao, preco, raridade = "comum", extra]) => ({
    id: `${categoria}:${valor}`, categoria, valor, nome, descricao, preco, raridade, ...extra,
  }));

export const CATALOGO: ItemCatalogo[] = [
  ...def("roupa", [
    ["camiseta", "Camiseta", "O básico de todo dia.", 0],
    ["moletom", "Moletom com capuz", "Para o ar-condicionado do laboratório.", 0],
    ["jaqueta", "Jaqueta aberta", "Jaqueta com camiseta listrada por baixo.", 0],
    ["campus", "Polo do campus", "Gola branca e brasão dourado.", 0],
    ["vestido", "Vestido", "Leve para o calor do sertão.", 0],
    ["sueter", "Suéter listrado", "Listras de biblioteca.", 35],
    ["social", "Camisa social e gravata", "Pronto para apresentar o TCC. A gravata usa a cor da roupa.", 40],
    ["puffer", "Jaqueta puffer", "Gomos fofinhos e gola alta.", 60, "raro"],
    ["jaleco", "Jaleco de laboratório", "Bolso com caneta. A camisa por baixo usa a cor da roupa.", 80, "raro"],
  ]),
  ...def("calca", [
    ["calca", "Calça", "Calça reta.", 0],
    ["bermuda", "Bermuda", "Para os dias de 35 °C.", 0],
    ["saia", "Saia", "Saia evasê.", 0],
    ["rasgada", "Calça rasgada", "Rasgos nos joelhos.", 30],
  ]),
  ...def("calcado", [
    ["tenis", "Tênis", "Sola branca.", 0],
    ["chinelo", "Chinelo", "Clássico baiano.", 0],
    ["bota", "Bota", "Cano médio.", 40],
    ["sapato", "Sapato social", "Brilha no auditório.", 40],
  ]),
  ...def("cabeca", [
    ["nenhum", "Nada", "Sem nada na cabeça.", 0],
    ["ahoge", "Fio rebelde", "Aquele fio que não abaixa nunca.", 0],
    ["bone", "Boné", "Escolha a cor no editor.", 60, "comum", { usaCor: true }],
    ["gorro", "Gorro", "Com pompom.", 50, "comum", { usaCor: true, promo: 25 }],
    ["bandana", "Bandana", "Amarrada de lado.", 40, "comum", { usaCor: true }],
    ["laco", "Laço", "Laço grande no cabelo.", 40, "comum", { usaCor: true }],
    ["fone", "Fone de ouvido", "Para focar nos estudos.", 80, "raro", { usaCor: true }],
    ["bruxo", "Chapéu de mago", "Para quem domina os desafios.", 150, "epico", { usaCor: true }],
    ["couro", "Chapéu de couro", "Tradição do sertão nordestino.", 180, "epico"],
    ["capelo", "Capelo de formatura", "Com borla dourada.", 220, "epico"],
    ["coroa", "Coroa", "Só para lendas do campus.", 400, "lendario"],
  ]),
  ...def("rosto", [
    ["nenhum", "Nada", "Rosto livre.", 0],
    ["curativo", "Curativo", "Marca de quem joga bola no intervalo.", 15],
    ["redondos", "Óculos redondos", "Armação fina.", 40],
    ["quadrados", "Óculos quadrados", "Armação grossa.", 40],
    ["escuros", "Óculos escuros", "Estilo no pátio.", 70, "raro"],
    ["vr", "Óculos de realidade virtual", "Direto do laboratório de inovação.", 200, "epico"],
  ]),
  ...def("pescoco", [
    ["nenhum", "Nada", "Pescoço livre.", 0],
    ["cracha", "Crachá do campus", "Cordão com crachá. Escolha a cor do cordão.", 0, "comum", { usaCor: true }],
    ["borboleta", "Gravata borboleta", "Elegante.", 35, "comum", { usaCor: true }],
    ["cachecol", "Cachecol", "Com listras.", 45, "comum", { usaCor: true }],
    ["medalha", "Medalha de honra", "Para quem brilhou na olimpíada.", 300, "lendario"],
  ]),
  ...def("costas", [
    ["nenhum", "Nada", "Sem nada nas costas.", 0],
    ["mochila", "Mochila", "Cabe o notebook e o lanche.", 0],
    ["carteiro", "Bolsa carteiro", "Alça atravessada.", 50, "comum", { usaCor: true }],
    ["violao", "Violão", "Para o sarau do campus.", 140, "epico"],
    ["capa", "Capa de herói", "Usa a cor do acessório.", 180, "epico", { usaCor: true }],
    ["asas", "Asas de pixel", "Raríssimas.", 450, "lendario"],
  ]),
  ...def("mao", [
    ["nenhum", "Nada", "Mãos livres.", 0],
    ["cafe", "Caneca de café", "Combustível de estudante.", 25, "comum", { usaCor: true }],
    ["livro", "Livro", "Capa na cor do acessório.", 25, "comum", { usaCor: true }],
    ["calculadora", "Calculadora científica", "Para cálculo e física.", 45],
    ["notebook", "Notebook", "Debaixo do braço.", 60],
    ["tubo", "Tubo de ensaio", "Cuidado, está borbulhando.", 70, "raro"],
  ]),
  ...def("mascote", [
    ["nenhum", "Nenhum", "Sem mascote.", 0],
    ["gato", "Gato laranja", "Dorme em cima do teclado.", 120, "raro"],
    ["cachorro", "Cachorro caramelo", "O vira-lata mais famoso do Brasil.", 120, "raro"],
    ["calango", "Calango", "Rei das pedras da caatinga.", 150, "epico"],
    ["coruja", "Coruja", "Símbolo do conhecimento.", 200, "epico"],
    ["robo", "Robô", "Construído no clube de robótica.", 350, "lendario"],
  ]),
  ...def("fundo", [
    ["noite", "Noite estrelada", "Céu limpo do interior.", 0],
    ["campus", "Campus", "Prédio, árvore e céu azul.", 0],
    ["biblioteca", "Biblioteca", "Estantes cheias de livros.", 60, "comum", { promo: 40 }],
    ["sala", "Sala de aula", "Quadro verde e giz.", 60],
    ["laboratorio", "Laboratório", "Bancada e vidrarias.", 80, "raro"],
    ["caatinga", "Pôr do sol na caatinga", "Mandacarus contra o céu laranja.", 100, "raro"],
    ["litoral", "Litoral baiano", "Mar, areia e coqueiro.", 100, "raro"],
    ["chapada", "Chapada", "Morros de topo reto ao amanhecer.", 150, "epico"],
    ["saojoao", "Noite de São João", "Bandeirinhas e fogueira.", 150, "epico"],
    ["espaco", "Espaço", "Planetas e estrelas.", 250, "lendario"],
  ]),
  ...def("tema", [
    ["padrao", "HyperCamp", "O tema padrão, escuro com verde.", 0],
    ["contraste", "Alto contraste", "Preto, branco e amarelo para leitura fácil.", 0],
    ["papel", "Papel", "Claro e limpo.", 70],
    ["caatinga", "Caatinga", "Terracota e areia.", 120, "raro"],
    ["oceano", "Oceano", "Azul profundo e verde-água.", 120, "raro", { promo: 30 }],
    ["floresta", "Floresta", "Verde musgo.", 120, "raro"],
    ["lavanda", "Lavanda", "Roxo suave e menta.", 150, "epico"],
    ["cafe", "Café com leite", "Sépia claro e verde-azulado.", 150, "epico"],
    ["saojoao", "Arraiá", "Azul de noite e laranja de fogueira.", 180, "epico"],
    ["neon", "Neon", "Rosa e ciano de cidade à noite.", 200, "epico"],
    ["gameboy", "Portátil retrô", "Quatro tons de verde, como os consoles antigos.", 300, "lendario"],
  ]),
  ...def("botoes", [
    ["pixel", "Pixel 3D", "Botões grossos que afundam ao tocar.", 0],
    ["suave", "Suave", "Botões arredondados e leves.", 60],
    ["retro", "Retrô", "Cantos retos e sombra diagonal.", 80, "raro"],
    ["brilho", "Brilho", "Contorno luminoso na cor do tema.", 150, "epico"],
  ]),
  ...def("icones", [
    ["linhas", "Linhas", "Ícones de traço fino.", 0],
    ["pixel", "Pixel", "Ícones desenhados em pixel art.", 120, "raro"],
  ]),
  ...def("fonte", [
    ["pixelify", "Pixelify", "Títulos em pixel arredondado.", 0],
    ["silkscreen", "Silkscreen", "Pixel fino e largo.", 60],
    ["vt323", "Terminal", "Como um terminal antigo.", 60],
    ["press", "Arcade", "Letras de fliperama.", 100, "raro"],
  ]),
  ...def("efeito", [
    ["nenhum", "Nenhum", "Sem efeito.", 0],
    ["brilhos", "Brilhos", "Faíscas douradas.", 90, "raro"],
    ["coracoes", "Corações", "Corações subindo.", 90, "raro", { promo: 20 }],
    ["notas", "Notas musicais", "Para quem estuda ouvindo música.", 90, "raro"],
    ["folhas", "Folhas", "Folhas caindo devagar.", 90, "raro"],
    ["binario", "Chuva binária", "Zeros e uns caindo.", 150, "epico"],
  ]),
];

export const PACOTES: Pacote[] = [
  { id: "pacote:sertao", nome: "Pacote Sertão", descricao: "Chapéu de couro, calango, fundo e tema da caatinga.", itens: ["cabeca:couro", "mascote:calango", "fundo:caatinga", "tema:caatinga"], desconto: 30, raridade: "epico" },
  { id: "pacote:laboratorio", nome: "Kit Laboratório", descricao: "Jaleco, óculos, tubo de ensaio e o laboratório de fundo.", itens: ["roupa:jaleco", "rosto:quadrados", "mao:tubo", "fundo:laboratorio"], desconto: 25, raridade: "raro" },
  { id: "pacote:formatura", nome: "Formatura", descricao: "Capelo, medalha de honra e camisa social.", itens: ["cabeca:capelo", "pescoco:medalha", "roupa:social"], desconto: 20, raridade: "lendario" },
  { id: "pacote:lofi", nome: "Estudos Lo-fi", descricao: "Biblioteca, café, fone, tema lavanda e notas musicais.", itens: ["fundo:biblioteca", "mao:cafe", "cabeca:fone", "tema:lavanda", "efeito:notas"], desconto: 25, raridade: "epico" },
  { id: "pacote:hacker", nome: "Hacker do Campus", descricao: "Tema neon, chuva binária, óculos escuros e ícones pixel.", itens: ["tema:neon", "efeito:binario", "rosto:escuros", "icones:pixel"], desconto: 30, raridade: "epico" },
  { id: "pacote:arraia", nome: "Arraiá", descricao: "Noite de São João, tema Arraiá, bandana e brilhos.", itens: ["fundo:saojoao", "tema:saojoao", "cabeca:bandana", "efeito:brilhos"], desconto: 25, raridade: "epico" },
];

export const NOME_CATEGORIA: Record<Categoria, string> = {
  roupa: "Roupa", calca: "Parte de baixo", calcado: "Calçado", cabeca: "Cabeça", rosto: "Rosto", pescoco: "Pescoço",
  costas: "Costas", mao: "Na mão", mascote: "Mascote", fundo: "Fundo", tema: "Tema do app", botoes: "Estilo de botão",
  icones: "Pacote de ícones", fonte: "Fonte", efeito: "Efeito",
};

export const POR_ID: Record<string, ItemCatalogo> = Object.fromEntries(CATALOGO.map((i) => [i.id, i]));

export const RARIDADES: Record<Raridade, { nome: string; cor: string }> = {
  comum: { nome: "Comum", cor: "#9aa1b8" },
  raro: { nome: "Raro", cor: "#4c9bff" },
  epico: { nome: "Épico", cor: "#b06bff" },
  lendario: { nome: "Lendário", cor: "#f6b93b" },
};

/** Preço final de um item, já com a promoção. */
export function precoFinal(item: ItemCatalogo) {
  return item.promo ? Math.round((item.preco * (100 - item.promo)) / 100) : item.preco;
}

/** Preço do pacote considerando só os itens que a pessoa ainda não tem. */
export function precoPacote(p: Pacote, inventario: string[]) {
  const faltando = p.itens.filter((id) => !inventario.includes(id) && (POR_ID[id]?.preco ?? 0) > 0);
  const soma = faltando.reduce((s, id) => s + precoFinal(POR_ID[id]), 0);
  return { faltando, soma, preco: Math.round((soma * (100 - p.desconto)) / 100) };
}

export function itensDe(categoria: Categoria) {
  return CATALOGO.filter((i) => i.categoria === categoria);
}

export function temItem(id: string, inventario: string[]) {
  const item = POR_ID[id];
  return !!item && (item.preco === 0 || inventario.includes(id));
}
