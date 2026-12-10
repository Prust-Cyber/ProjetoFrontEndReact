// ============================================================
// dados.js – rede (fetch) e persistência (localStorage)
// Nunca guardar dados sensíveis (senhas, tokens, documentos).
// ============================================================

const CHAVE_PERFIL = "skillmatch:perfil";
const CHAVE_PREFERENCIAS = "skillmatch:preferencias";

export const PREFERENCIAS_PADRAO = {
  tema: null, // null = seguir o sistema
  ordenacao: "compatibilidade",
  modalidade: "todas",
};

// RF13 – o caminho do fetch é relativo à PÁGINA (index.html), não a este arquivo
export async function carregarVagas(url = "./assets/data/vagas.json") {
  const resposta = await fetch(url);
  if (!resposta.ok) {
    throw new Error(`Falha ao carregar as vagas (HTTP ${resposta.status}).`);
  }
  const dados = await resposta.json();
  if (!Array.isArray(dados)) {
    throw new Error("Formato inesperado no catálogo de vagas.");
  }
  return dados;
}

// RF14 – lê e converte; devolve null na primeira visita ou se o JSON estiver quebrado
function lerJSON(chave) {
  try {
    const texto = localStorage.getItem(chave);
    return texto === null ? null : JSON.parse(texto);
  } catch (erro) {
    console.warn(`Não foi possível ler "${chave}" do localStorage.`, erro);
    return null;
  }
}

function gravarJSON(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch (erro) {
    console.warn(`Não foi possível gravar "${chave}" no localStorage.`, erro);
    return false;
  }
}

export function salvarPerfil(perfil) {
  return gravarJSON(CHAVE_PERFIL, perfil);
}

export function carregarPerfil() {
  const perfil = lerJSON(CHAVE_PERFIL);
  const valido =
    perfil !== null &&
    typeof perfil.nome === "string" &&
    typeof perfil.area === "string" &&
    Array.isArray(perfil.habilidades) &&
    typeof perfil.experienciaAnos === "number";
  return valido ? perfil : null;
}

export function salvarPreferencias(preferencias) {
  return gravarJSON(CHAVE_PREFERENCIAS, preferencias);
}

export function carregarPreferencias() {
  const salvas = lerJSON(CHAVE_PREFERENCIAS);
  return { ...PREFERENCIAS_PADRAO, ...(salvas || {}) };
}
