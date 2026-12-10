// ============================================================
// main.js – o FLUXO: junta dados (fetch/localStorage) + motor (regras) + ui (tela)
// ============================================================
import {
  Candidato,
  criarVagas,
  analisarVagas,
  encontrarMelhorVaga,
  gerarRecomendacao,
  criarContador,
  separarHabilidades,
  normalizar,
} from "./motor.js";
import {
  carregarVagas,
  carregarPerfil,
  salvarPerfil,
  carregarPreferencias,
  salvarPreferencias,
} from "./dados.js";
import {
  aplicarTema,
  iniciarControles,
  iniciarFormulario,
  preencherFormulario,
  mostrarEstado,
  limparEstado,
  mostrarMensagemFinal,
  mostrarMensagemPerfil,
  renderizarResultado,
  limparResultado,
} from "./ui.js";

const proximaAnalise = criarContador(); // closure: quantas análises nesta sessão
let preferencias = carregarPreferencias();
let vagas = [];
let candidato = null;
let resultado = null; // { analises, melhor, recomendacao }

// ---------- Dados ----------
async function carregarCatalogo() {
  mostrarEstado("carregando", "Carregando vagas…");
  try {
    const dados = await carregarVagas();
    vagas = criarVagas(dados); // JSON -> instâncias de Vaga / VagaFrontEnd
    if (vagas.length === 0) {
      mostrarEstado("vazio", "Nada encontrado: o catálogo não tem vagas no momento.");
      return false;
    }
    limparEstado();
    return true;
  } catch (erro) {
    console.error(erro);
    mostrarEstado(
      "erro",
      "Não foi possível carregar as vagas. Confira sua conexão e se a página está aberta por um servidor (Live Server).",
      carregarEAnalisar
    );
    return false;
  }
}

async function carregarEAnalisar() {
  const ok = await carregarCatalogo();
  if (!ok) return;
  if (candidato) {
    executarAnalise();
  } else {
    mostrarEstado("dica", "Preencha seu perfil para ver a compatibilidade com as vagas.");
  }
}

// ---------- Análise ----------
function montarMensagemFinal(numero, analises, melhor) {
  const primeiraAlta = analises.find((a) => a.percentual >= 80);
  const todasBaixas = analises.every((a) => a.percentual < 50);
  let texto = `Análise nº ${numero} concluída. Melhor vaga: ${melhor.vaga.cargo} na ${melhor.vaga.empresa} (${melhor.percentual}%).`;
  if (!primeiraAlta && todasBaixas) {
    texto += " Nenhuma vaga passou de 49%: vale investir nos estudos recomendados.";
  }
  return texto;
}

function executarAnalise() {
  if (!candidato || vagas.length === 0) return;

  // O callback recebe as análises prontas e fecha o fluxo
  analisarVagas(vagas, candidato, (analises) => {
    const melhor = encontrarMelhorVaga(analises, candidato);
    const recomendacao = gerarRecomendacao(analises);
    resultado = { analises, melhor, recomendacao };
    mostrarMensagemFinal(montarMensagemFinal(proximaAnalise(), analises, melhor));
  });

  limparEstado();
  atualizarTela();
}

function atualizarTela() {
  if (!resultado) return;

  const filtradas = resultado.analises.filter(
    (a) => preferencias.modalidade === "todas" || normalizar(a.vaga.modalidade) === preferencias.modalidade
  );
  const ordenadas = [...filtradas].sort((a, b) =>
    preferencias.ordenacao === "salario"
      ? b.vaga.salario - a.vaga.salario
      : b.percentual - a.percentual
  );

  renderizarResultado({
    candidato,
    melhor: resultado.melhor,
    recomendacao: resultado.recomendacao,
    cards: ordenadas,
  });

  if (ordenadas.length === 0) {
    mostrarEstado("vazio", "Nada encontrado: nenhuma vaga com essa modalidade.");
  } else {
    limparEstado();
  }
}

// ---------- Eventos ----------
async function aoEnviarPerfil(dados) {
  candidato = new Candidato(
    dados.nome,
    dados.area,
    separarHabilidades(dados.habilidades),
    Number(dados.experiencia)
  );
  const salvou = salvarPerfil(candidato.paraObjeto());
  mostrarMensagemPerfil(
    salvou ? "Perfil salvo neste navegador." : "Não foi possível salvar o perfil neste navegador."
  );

  if (vagas.length === 0) {
    await carregarEAnalisar();
  } else {
    executarAnalise();
  }
}

function aoMudarFiltros(novas) {
  preferencias = { ...preferencias, ...novas };
  salvarPreferencias(preferencias);
  atualizarTela();
}

function aoAlternarTema() {
  const atual = document.documentElement.dataset.tema;
  preferencias = { ...preferencias, tema: atual === "escuro" ? "claro" : "escuro" };
  salvarPreferencias(preferencias);
  aplicarTema(preferencias.tema);
}

// ---------- Início ----------
async function iniciar() {
  const escuroNoSistema = window.matchMedia("(prefers-color-scheme: dark)").matches;
  aplicarTema(preferencias.tema ?? (escuroNoSistema ? "escuro" : "claro"));

  iniciarFormulario(aoEnviarPerfil);
  iniciarControles(preferencias, { aoMudarFiltros, aoAlternarTema });
  limparResultado();

  const salvo = carregarPerfil(); // null na primeira visita
  if (salvo) {
    candidato = new Candidato(salvo.nome, salvo.area, salvo.habilidades, salvo.experienciaAnos);
    preencherFormulario(salvo);
  }
  await carregarEAnalisar();
}

iniciar();
