# SkillMatch Web

Aplicação web (Single Page) que compara o seu perfil com vagas de **front-end júnior**: mostra o percentual de compatibilidade de cada vaga, as habilidades que você tem e as que faltam, a vaga mais compatível e uma recomendação do que estudar primeiro.

É a evolução do mini-projeto **SkillMatch JS** (script de console) para um produto com tela, feito só com HTML, CSS e JavaScript puro.

- **Vídeo de apresentação:** https://drive.google.com/drive/folders/1ljsi5z2pV7oi11hkkMxmG9wJiJ95I3W2
- **Kanban (Trello):** _Por preferencia, criei uma planilha e utilizei como kanban. Esta anexado no diretorio "Planejamento"_
- **Online (opcional, GitHub Pages):** Nao postado de online.

## Problema que resolve

Quem está começando não sabe o quanto o próprio perfil atende às vagas nem o que estudar para melhorar. O SkillMatch responde isso em segundos.

## Como executar

O projeto usa módulos ES e `fetch`, então **não funciona abrindo o arquivo direto (`file://`)**.

1. Instale o [VS Code](https://code.visualstudio.com/) e a extensão **Live Server**.
2. Clone o repositório: `git clone <link-do-repositorio>`
3. Abra a pasta no VS Code, clique com o botão direito em `index.html` e escolha **Open with Live Server**.
4. Preencha o formulário e clique em **Analisar compatibilidade**.

## Estrutura

```
skillmatch-web/
├── index.html
├── README.md
├── planejamento/
└── assets/
    ├── styles/index.style.css
    ├── scripts/
    │   ├── main.js    # fluxo: junta dados + motor + tela
    │   ├── motor.js   # regras: classes, compatibilidade, classificação, recomendação
    │   ├── ui.js      # tela: formulário, validação, eventos, cards no DOM
    │   └── dados.js   # fetch das vagas + localStorage
    ├── data/vagas.json
    └── img/ (logo.svg, icone-perfil.svg)
```

## Regras do motor

- **Compatibilidade (`Vaga`):** `requisitos que você tem ÷ total de requisitos × 100`, arredondado.
- **Compatibilidade (`VagaFrontEnd`, herda de `Vaga`):** requisitos **essenciais** valem peso 2 e os demais peso 1. Foi criada porque vagas de front-end destacam o que é indispensável; ela sobrescreve o cálculo e o rótulo e acrescenta `stack` e `essenciais`.
- **Classificação:** 80–100% Alta · 50–79% Média · 0–49% Baixa (`if/else`).
- **Melhor vaga:** maior percentual (`reduce`). Em empate, vence a vaga cujo **tempo mínimo de experiência** você atende.
- **Recomendação:** a habilidade que falta em **mais vagas** vem primeiro; empate em ordem alfabética.
- A comparação ignora maiúsculas e acentos. Use nomes iguais aos das vagas (ex.: "JavaScript", não "JS").

## Conceitos aplicados

| Conceito | Onde |
|---|---|
| Objetos, arrays, tipos, operadores, condicionais | `motor.js`, `vagas.json` |
| `map`, `filter`, `find`, `every`, `reduce` | `analisarVagas`, `Vaga.analisar`, `encontrarMelhorVaga`, `montarMensagemFinal` (`main.js`) |
| Laços | `separarHabilidades`, `gerarRecomendacao` (`for...of`) |
| Classes, `this`, herança | `Candidato`, `Vaga`, `VagaFrontEnd` |
| Callback | `analisarVagas(vagas, candidato, aoFinalizar)`, `iniciarFormulario(aoEnviar)` |
| Closure | `criarContador` (conta as análises da sessão) |
| Promise / async-await / fetch | `carregarVagas` e `carregarCatalogo` (3 estados: carregando, vazio, erro) |
| localStorage | `dados.js` (perfil e preferências, com `JSON` e tratamento de `null`) |
| DOM e eventos | `ui.js` (`addEventListener`, `preventDefault`, `createElement`, `classList`) |
| HTML semântico, acessibilidade e SEO | `index.html` (landmarks, um `h1`, `label/for`, `alt`, `lang`, `title`, `meta description`) |
| Flexbox, mobile-first, media queries | `index.style.css` |
| Módulos ES | `import`/`export` entre os 4 scripts |
| Extras | tema claro/escuro, ordenação e filtro por modalidade (persistidos) |

## Possíveis melhorias

- Aceitar sinônimos de habilidades (ex.: "JS" = "JavaScript").
- Deploy no GitHub Pages.
- Mais vagas e filtro por faixa salarial.

## Uso de IA

_Declaro o uso de ferramentas de IA para ajuda nas etapas de:_
_planejamento_
_Revisao de erros_
_Esclarecimento de duvidas que surgiram._
