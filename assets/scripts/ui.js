// ============================================================
// ui.js – a TELA: formulário, eventos e desenho dos cards no DOM
// Textos do usuário entram com textContent (nunca innerHTML), evitando injeção de HTML.
// ============================================================

const $ = (seletor) => document.querySelector(seletor);

// Cria um elemento: criar("p", { classe: "x", texto: "Oi", atributos: { id: "a" } }, [filhos])
function criar(tag, { classe, texto, atributos } = {}, filhos = []) {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  if (texto !== undefined) no.textContent = texto;
  for (const [nome, valor] of Object.entries(atributos || {})) {
    no.setAttribute(nome, valor);
  }
  filhos.forEach((filho) => no.appendChild(filho));
  return no;
}

const formatarMoeda = (valor) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

const pluralAnos = (anos) => `${anos} ${anos === 1 ? "ano" : "anos"}`;

// ------------------------------------------------------------
// Estados: carregando / vazio / erro / dica
// ------------------------------------------------------------
export function mostrarEstado(tipo, mensagem, aoTentarNovamente) {
  const area = $("#estado");
  area.innerHTML = "";
  area.className = `estado estado--${tipo}`;
  area.setAttribute("role", tipo === "erro" ? "alert" : "status");
  area.appendChild(criar("p", { texto: mensagem }));

  if (tipo === "erro" && typeof aoTentarNovamente === "function") {
    const botao = criar("button", { classe: "botao", texto: "Tentar novamente", atributos: { type: "button" } });
    botao.addEventListener("click", aoTentarNovamente);
    area.appendChild(botao);
  }
  area.hidden = false;
}

export function limparEstado() {
  const area = $("#estado");
  area.innerHTML = "";
  area.hidden = true;
}

export function mostrarMensagemFinal(texto) {
  $("#mensagem-final").textContent = texto;
}

export function mostrarMensagemPerfil(texto) {
  $("#mensagem-perfil").textContent = texto;
}

// ------------------------------------------------------------
// Tema e controles
// ------------------------------------------------------------
export function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema;
  const botao = $("#btn-tema");
  botao.setAttribute("aria-pressed", String(tema === "escuro"));
  botao.textContent = tema === "escuro" ? "Tema claro" : "Tema escuro";
}

export function iniciarControles(preferencias, { aoMudarFiltros, aoAlternarTema }) {
  const ordenacao = $("#ordenacao");
  const modalidade = $("#modalidade");
  ordenacao.value = preferencias.ordenacao;
  modalidade.value = preferencias.modalidade;

  const aoMudar = () => aoMudarFiltros({ ordenacao: ordenacao.value, modalidade: modalidade.value });
  ordenacao.addEventListener("change", aoMudar);
  modalidade.addEventListener("change", aoMudar);
  $("#btn-tema").addEventListener("click", aoAlternarTema);
}

// ------------------------------------------------------------
// Formulário: eventos + validação acessível
// ------------------------------------------------------------
const CAMPOS = ["nome", "area", "habilidades", "experiencia"];

export function preencherFormulario(perfil) {
  $("#nome").value = perfil.nome;
  $("#area").value = perfil.area;
  $("#habilidades").value = perfil.habilidades.join(", ");
  $("#experiencia").value = perfil.experienciaAnos;
}

function lerFormulario() {
  return {
    nome: $("#nome").value.trim(),
    area: $("#area").value,
    habilidades: $("#habilidades").value.trim(),
    experiencia: $("#experiencia").value.trim(),
  };
}

function validarFormulario(dados) {
  const erros = {};
  if (dados.nome.length < 2) {
    erros.nome = "Informe seu nome (mínimo de 2 letras).";
  }
  if (dados.area === "") {
    erros.area = "Escolha uma área de interesse.";
  }
  if (!/[^,;\s]/.test(dados.habilidades)) {
    erros.habilidades = "Informe pelo menos uma habilidade, separada por vírgula.";
  }
  const anos = Number(dados.experiencia);
  if (dados.experiencia === "" || Number.isNaN(anos) || anos < 0 || anos > 50) {
    erros.experiencia = "Informe o tempo de experiência em anos (de 0 a 50).";
  }
  return erros;
}

function limparErros() {
  for (const campo of CAMPOS) {
    const entrada = $(`#${campo}`);
    entrada.removeAttribute("aria-invalid");
    entrada.classList.remove("campo__entrada--invalida");
    $(`#erro-${campo}`).textContent = "";
  }
}

function mostrarErros(erros) {
  let primeiro = null;
  for (const campo of CAMPOS) {
    if (erros[campo]) {
      const entrada = $(`#${campo}`);
      entrada.setAttribute("aria-invalid", "true");
      entrada.classList.add("campo__entrada--invalida");
      $(`#erro-${campo}`).textContent = erros[campo];
      primeiro = primeiro || entrada;
    }
  }
  if (primeiro) primeiro.focus();
}

// aoEnviar é um CALLBACK: só é chamado quando os dados são válidos
export function iniciarFormulario(aoEnviar) {
  const formulario = $("#form-perfil");

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    limparErros();
    mostrarMensagemPerfil("");
    const dados = lerFormulario();
    const erros = validarFormulario(dados);
    if (Object.keys(erros).length > 0) {
      mostrarErros(erros);
      return;
    }
    aoEnviar(dados);
  });

  // Ao corrigir um campo, o erro dele some
  for (const campo of CAMPOS) {
    $(`#${campo}`).addEventListener("input", () => {
      const entrada = $(`#${campo}`);
      entrada.removeAttribute("aria-invalid");
      entrada.classList.remove("campo__entrada--invalida");
      $(`#erro-${campo}`).textContent = "";
    });
  }
}

// ------------------------------------------------------------
// Render dinâmico (RF11)
// ------------------------------------------------------------
function criarListaChips(titulo, itens, classe, vazio) {
  const lista = criar("ul", { classe: `chips ${classe}` });
  if (itens.length === 0) {
    lista.appendChild(criar("li", { classe: "chip chip--neutro", texto: vazio }));
  } else {
    itens.forEach((item) => lista.appendChild(criar("li", { classe: "chip", texto: item })));
  }
  return criar("div", { classe: "card__bloco" }, [criar("p", { classe: "card__rotulo", texto: titulo }), lista]);
}

function criarCard(analise, candidato) {
  const { vaga, percentual, classificacao, encontradas, faltantes } = analise;
  const atende = candidato.atendeExperiencia(vaga.experienciaMinima);

  const barra = criar("div", { classe: "barra", atributos: { "aria-hidden": "true" } }, [
    criar("div", { classe: `barra__preenchimento barra__preenchimento--${classificacao.nivel}` }),
  ]);
  barra.firstChild.style.width = `${percentual}%`;

  const detalhes = criar("ul", { classe: "card__detalhes" }, [
    criar("li", { texto: `${vaga.modalidade} · ${formatarMoeda(vaga.salario)}` }),
    criar("li", {
      texto: `Experiência mínima: ${pluralAnos(vaga.experienciaMinima)} (${atende ? "você atende" : "abaixo do mínimo"})`,
    }),
  ]);
  if (vaga.stack) {
    detalhes.appendChild(criar("li", { texto: `Stack: ${vaga.stack}` }));
  }

  const cartao = criar("article", { classe: "card" }, [
    criar("h4", { classe: "card__titulo", texto: vaga.cargo }),
    criar("p", { classe: "card__empresa", texto: vaga.empresa }),
    criar("p", { classe: "card__percentual", texto: `${percentual}% de compatibilidade` }),
    barra,
    criar("p", { classe: `selo selo--${classificacao.nivel}`, texto: classificacao.rotulo }),
    detalhes,
    criarListaChips("Você já tem:", encontradas, "chips--ok", "Nenhum requisito atendido"),
    criarListaChips("Faltam:", faltantes, "chips--falta", "Nada falta!"),
  ]);
  return criar("li", { classe: "cards__item" }, [cartao]);
}

function renderizarResumoPerfil(candidato) {
  const area = $("#resumo-perfil");
  area.innerHTML = "";
  area.appendChild(criar("h3", { texto: "Resumo do perfil" }));
  area.appendChild(
    criar("p", {
      texto: `${candidato.nome} · ${candidato.area} · ${pluralAnos(candidato.experienciaAnos)} de experiência · ${candidato.habilidades.length} habilidade(s)`,
    })
  );
  area.hidden = false;
}

function renderizarDestaque(melhor) {
  const area = $("#destaque");
  area.innerHTML = "";
  area.appendChild(criar("h3", { texto: "Vaga mais compatível" }));
  area.appendChild(criar("p", { classe: "destaque__vaga", texto: melhor.vaga.rotulo() }));
  area.appendChild(
    criar("p", { texto: `${melhor.percentual}% · ${melhor.classificacao.rotulo}` })
  );
  area.hidden = false;
}

function renderizarRecomendacao(recomendacao) {
  const area = $("#recomendacao");
  area.innerHTML = "";
  area.appendChild(criar("h3", { texto: "Recomendação de estudo" }));

  if (recomendacao.length === 0) {
    area.appendChild(criar("p", { texto: "Você atende a todos os requisitos das vagas. Bom trabalho!" }));
  } else {
    const [primeira] = recomendacao;
    area.appendChild(
      criar("p", {
        texto: `Comece por ${primeira.habilidade}: ela falta em ${primeira.vagasQueExigem} vaga(s).`,
      })
    );
    const lista = criar("ol", { classe: "recomendacao__lista" });
    recomendacao.slice(0, 5).forEach((item) => {
      lista.appendChild(
        criar("li", { texto: `${item.habilidade} (exigida em ${item.vagasQueExigem} vaga(s))` })
      );
    });
    area.appendChild(lista);
  }
  area.hidden = false;
}

// Desenha tudo que depende do resultado
export function renderizarResultado({ candidato, melhor, recomendacao, cards }) {
  renderizarResumoPerfil(candidato);
  renderizarDestaque(melhor);
  renderizarRecomendacao(recomendacao);

  const lista = $("#lista-vagas");
  lista.innerHTML = "";
  cards.forEach((analise) => lista.appendChild(criarCard(analise, candidato)));
  $("#controles").hidden = false;
}

export function limparResultado() {
  for (const id of ["#resumo-perfil", "#destaque", "#recomendacao"]) {
    $(id).innerHTML = "";
    $(id).hidden = true;
  }
  $("#lista-vagas").innerHTML = "";
  $("#controles").hidden = true;
  mostrarMensagemFinal("");
}
