// ============================================================
// motor.js – as REGRAS do SkillMatch (sem DOM, sem fetch)
// ============================================================

// Compara textos ignorando maiúsculas, espaços e acentos
export const normalizar = (texto) =>
  texto
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

// Transforma "HTML, css; JavaScript" em ["HTML", "css", "JavaScript"] (sem repetidos)
export function separarHabilidades(texto) {
  const vistas = [];
  const resultado = [];
  for (const parte of texto.split(/[,;]/)) {
    const habilidade = parte.trim();
    const chave = normalizar(habilidade);
    if (habilidade !== "" && !vistas.includes(chave)) {
      vistas.push(chave);
      resultado.push(habilidade);
    }
  }
  return resultado;
}

// ------------------------------------------------------------
// RF01 + RF07 – Candidato
// ------------------------------------------------------------
export class Candidato {
  constructor(nome, area, habilidades, experienciaAnos) {
    this.nome = nome;
    this.area = area;
    this.habilidades = habilidades;
    this.experienciaAnos = experienciaAnos;
  }

  temHabilidade(habilidade) {
    return this.habilidades.some((h) => normalizar(h) === normalizar(habilidade));
  }

  atendeExperiencia(anosMinimos) {
    return this.experienciaAnos >= anosMinimos;
  }

  // Objeto simples, pronto para JSON.stringify (localStorage)
  paraObjeto() {
    return {
      nome: this.nome,
      area: this.area,
      habilidades: this.habilidades,
      experienciaAnos: this.experienciaAnos,
    };
  }
}

// ------------------------------------------------------------
// RF03 + RF07 – Vaga: o cálculo de compatibilidade é método da classe
// ------------------------------------------------------------
export class Vaga {
  constructor({ id, empresa, cargo, requisitos, salario, modalidade, experienciaMinima }) {
    this.id = id;
    this.empresa = empresa;
    this.cargo = cargo;
    this.requisitos = requisitos;
    this.salario = salario;
    this.modalidade = modalidade;
    this.experienciaMinima = experienciaMinima;
  }

  // Separa requisitos encontrados × faltantes e calcula o percentual
  analisar(candidato) {
    const encontradas = this.requisitos.filter((req) => candidato.temHabilidade(req));
    const faltantes = this.requisitos.filter((req) => !candidato.temHabilidade(req));
    return { encontradas, faltantes, percentual: this.calcularPercentual(encontradas) };
  }

  // Regra padrão: todos os requisitos têm o mesmo peso
  calcularPercentual(encontradas) {
    return Math.round((encontradas.length / this.requisitos.length) * 100);
  }

  rotulo() {
    return `${this.cargo} · ${this.empresa}`;
  }
}

// ------------------------------------------------------------
// RF07 – Herança: vagas de front-end destacam requisitos essenciais
// (peso 2) e informam a stack. Sobrescreve o cálculo e o rótulo.
// ------------------------------------------------------------
export class VagaFrontEnd extends Vaga {
  constructor(dados) {
    super(dados);
    this.stack = dados.stack;
    this.essenciais = dados.essenciais;
  }

  peso(requisito) {
    return this.essenciais.some((e) => normalizar(e) === normalizar(requisito)) ? 2 : 1;
  }

  calcularPercentual(encontradas) {
    const pesoTotal = this.requisitos.reduce((soma, req) => soma + this.peso(req), 0);
    const pesoAtendido = encontradas.reduce((soma, req) => soma + this.peso(req), 0);
    return Math.round((pesoAtendido / pesoTotal) * 100);
  }

  rotulo() {
    return `${super.rotulo()} · Stack: ${this.stack}`;
  }
}

// JSON (dados) -> instâncias (regras)
export function criarVagas(dados) {
  return dados.map((d) => (d.tipo === "frontend" ? new VagaFrontEnd(d) : new Vaga(d)));
}

// ------------------------------------------------------------
// RF04 – Classificação (if/else)
// ------------------------------------------------------------
export function classificar(percentual) {
  if (percentual >= 80) {
    return { nivel: "alta", rotulo: "Alta compatibilidade" };
  } else if (percentual >= 50) {
    return { nivel: "media", rotulo: "Média compatibilidade" };
  } else {
    return { nivel: "baixa", rotulo: "Baixa compatibilidade" };
  }
}

// ------------------------------------------------------------
// RF08 – Closure: contador que mantém o estado entre chamadas
// ------------------------------------------------------------
export function criarContador() {
  let total = 0;
  return () => {
    total++;
    return total;
  };
}

// ------------------------------------------------------------
// RF06 + RF08 – map para analisar e CALLBACK chamado ao terminar
// ------------------------------------------------------------
export function analisarVagas(vagas, candidato, aoFinalizar) {
  const analises = vagas.map((vaga) => {
    const { percentual, encontradas, faltantes } = vaga.analisar(candidato);
    return { vaga, percentual, classificacao: classificar(percentual), encontradas, faltantes };
  });
  if (typeof aoFinalizar === "function") {
    aoFinalizar(analises);
  }
  return analises;
}

// ------------------------------------------------------------
// RF05 + RF01 – Melhor vaga (reduce). Em empate de percentual, o tempo
// de experiência desempata: vence a vaga cujo mínimo o candidato atende.
// ------------------------------------------------------------
export function encontrarMelhorVaga(analises, candidato) {
  if (analises.length === 0) return null;
  return analises.reduce((melhor, atual) => {
    if (atual.percentual !== melhor.percentual) {
      return atual.percentual > melhor.percentual ? atual : melhor;
    }
    const atendeAtual = candidato.atendeExperiencia(atual.vaga.experienciaMinima);
    const atendeMelhor = candidato.atendeExperiencia(melhor.vaga.experienciaMinima);
    return atendeAtual && !atendeMelhor ? atual : melhor;
  });
}

// ------------------------------------------------------------
// RF05 – Recomendação: a habilidade que mais falta (exigida em mais vagas)
// vem primeiro; empate -> ordem alfabética.
// ------------------------------------------------------------
export function gerarRecomendacao(analises) {
  const contagem = analises.reduce((acc, analise) => {
    for (const habilidade of analise.faltantes) {
      acc[habilidade] = (acc[habilidade] || 0) + 1;
    }
    return acc;
  }, {});

  return Object.entries(contagem)
    .map(([habilidade, vagasQueExigem]) => ({ habilidade, vagasQueExigem }))
    .sort(
      (a, b) =>
        b.vagasQueExigem - a.vagasQueExigem || a.habilidade.localeCompare(b.habilidade, "pt-BR")
    );
}
