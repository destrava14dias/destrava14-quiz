/* ═══════════════════════════════════════════════════════════════
   DESTRAVA 14 — Motor do quiz
   Lógica linear (7 perguntas, sem ramos). Resultado único:
   diagnóstico de Trava Insulínica, personalizado pelo espelho
   de respostas e nível de ativação calculado.
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
'use strict';

/* ─── Perguntas ────────────────────────────────────────────────── */
const PERGUNTAS = [
  {
    id: 'q1',
    titulo: 'Qual a sua faixa de idade?',
    tipo: 'emoji',
    opcoes: [
      { txt: '25 a 34 anos', emoji: '🌸' },
      { txt: '35 a 44 anos', emoji: '✨' },
      { txt: '45 a 54 anos', emoji: '🌿' },
      { txt: '55 anos ou mais', emoji: '💫' }
    ]
  },
  {
    id: 'q2',
    titulo: 'Como você descreveria a forma como você come hoje?',
    tipo: 'letra',
    opcoes: [
      { txt: 'Como bem: evito fritura, salada, prefiro naturais', val: 'bem' },
      { txt: 'Como razoavelmente: metade saudável, metade não', val: 'razoavel' },
      { txt: 'Como mal, e sei disso. Ainda não mudei.', val: 'mal' },
      { txt: 'Como muito bem e controlo tudo que entra', val: 'controlo' }
    ]
  },
  {
    id: 'q3',
    titulo: 'O que você já tentou para emagrecer?',
    hint: 'Selecione tudo que se aplica',
    tipo: 'multi',
    opcoes: [
      { txt: 'Contagem de calorias / app de dieta', val: 'calorias' },
      { txt: 'Low carb ou cetogênica', val: 'lowcarb' },
      { txt: 'Jejum intermitente', val: 'jejum' },
      { txt: 'Cardápio de nutricionista', val: 'nutri' },
      { txt: 'Suplemento ou termogênico', val: 'suplemento' },
      { txt: 'Detox ou chá emagrecedor', val: 'detox' },
      { txt: 'Já tentei tudo que você possa imaginar', val: 'tudo' }
    ]
  },
  {
    id: 'q4',
    titulo: 'Qual desses alimentos você consome achando que são saudáveis?',
    hint: 'Selecione tudo que se aplica',
    tipo: 'multi',
    opcoes: [
      { txt: '🫐 Açaí com granola, banana ou mel', val: 'acai' },
      { txt: '🥤 Suco de fruta natural', val: 'suco' },
      { txt: '🍌 Fruta como lanche (sozinha)', val: 'fruta' },
      { txt: '🥣 Granola ou aveia com mel', val: 'granola' },
      { txt: '🍞 Pão integral no café da manhã', val: 'pao' },
      { txt: '🥛 Iogurte com mel ou granola', val: 'iogurte' }
    ]
  },
  {
    id: 'q5',
    titulo: 'O que acontece quando você come saudável por uma semana inteira?',
    tipo: 'emoji',
    opcoes: [
      { txt: 'A balança não muda, às vezes até sobe', emoji: '😩', val: 'nao_muda' },
      { txt: 'Perco pouco, muito menos do que esperaria', emoji: '😔', val: 'pouco' },
      { txt: 'Fico estagnada: não pioro, mas não melhoro', emoji: '😤', val: 'estagnada' }
    ]
  },
  {
    id: 'q6',
    titulo: 'O quão importante é para você entender por que seu corpo não está respondendo?',
    tipo: 'emoji',
    opcoes: [
      { txt: 'Muito importante. Já estou cansada de não entender', emoji: '✅', val: 'muito' },
      { txt: 'Importante: quero uma explicação que faça sentido', emoji: '💪', val: 'importante' }
    ]
  },
  {
    id: 'q7',
    titulo: 'Se eu te mostrar por que a sua insulina está travando o metabolismo, e te der 14 dias para destravar sem cortar nenhum alimento, você está disposta a aplicar?',
    tipo: 'emoji',
    opcoes: [
      { txt: 'Sim, estou pronta', emoji: '🙌', val: 'sim' },
      { txt: 'Estou curiosa, quero entender melhor', emoji: '💭', val: 'curiosa' }
    ]
  }
];

/* ─── Por que cada tentativa falhou ───────────────────────────── */
const PORQUE_FALHOU = {
  calorias: {
    t: 'Você contou caloria e ficou dentro da meta.',
    p: 'Déficit calórico move o peso total, mas não resolve a trava insulínica. Quando a insulina continua elevada entre as refeições, as células de gordura ficam bloqueadas no modo "guardar" mesmo comendo menos. A balança pode mexer um pouco, mas a gordura localizada resiste.'
  },
  lowcarb: {
    t: 'Você fez low carb ou cetogênica.',
    p: 'A cetogênica funciona reduzindo insulina drasticamente. O problema é que quando você sai da dieta, os alimentos que voltam, mesmo os saudáveis, disparam a insulina de volta. A trava retorna mais rápida do que foi embora.'
  },
  jejum: {
    t: 'Você tentou jejum intermitente.',
    p: 'O jejum reduz a insulina durante a janela sem comer. Mas quando a janela de alimentação começa com alimentos de alto índice glicêmico, a insulina sobe acima do normal como resposta compensatória. A sequência do que você come ao quebrar o jejum é o que determina se a trava se fecha novamente ou não.'
  },
  nutri: {
    t: 'Você foi à nutricionista.',
    p: 'Cardápios prescritos ensinam o QUÊ comer. Quase nenhum ensina a ORDEM. A diferença entre comer salada antes ou depois do arroz é de 73% no pico de insulina, e essa informação raramente está no cardápio de consulta.'
  },
  suplemento: {
    t: 'Você tentou suplemento ou termogênico.',
    p: 'Termogênicos aceleram o metabolismo basal em 4 a 8%. Efeito real, mas pequeno. Quando a trava insulínica está ativa, esse ganho não é suficiente para compensar o bloqueio de liberação de gordura nas células adiposas.'
  },
  detox: {
    t: 'Você fez detox ou chá emagrecedor.',
    p: 'Detox reduz inflamação e melhora a digestão. É real e útil. Mas não atua no mecanismo da trava insulínica. Por isso você se sente melhor durante, desincha um pouco, e depois o padrão anterior volta. Não foi ineficácia do detox. O problema estava em outro lugar.'
  },
  tudo: {
    t: 'Você já tentou de tudo.',
    p: 'Esse é exatamente o perfil de quem encontra a Trava Insulínica. Não é que as intervenções não funcionaram: todas atuaram em sintomas diferentes. Nenhuma alcançou a causa raiz: a ordem em que os alimentos chegam no intestino e o efeito disso na insulina ao longo do dia.'
  }
};

const GATILHOS_NOMES = {
  acai:    'Açaí com granola, banana ou mel',
  suco:    'Suco de fruta natural',
  fruta:   'Fruta como lanche (sozinha)',
  granola: 'Granola ou aveia com mel',
  pao:     'Pão integral no café da manhã',
  iogurte: 'Iogurte com mel ou granola'
};

/* ─── Estado ───────────────────────────────────────────────────── */
function criarEstado() {
  return {
    nome: '',
    respostas: {},
    gatilhos: 0,
    tentativas: 0
  };
}

function pontuar(estado, pergunta, opcao) {
  const titulo = typeof pergunta.titulo === 'function'
    ? pergunta.titulo(estado.nome)
    : pergunta.titulo;
  estado.respostas[pergunta.id] = {
    pergunta: titulo,
    txt: opcao.txt,
    val: opcao.val || opcao.txt
  };
}

function pontuarMulti(estado, pergunta, selecionados) {
  const vals = selecionados.map(s => s.val);
  const txts = selecionados.map(s => s.txt);
  estado.respostas[pergunta.id] = { pergunta: pergunta.titulo, vals: vals, txts: txts };
  if (pergunta.id === 'q3') estado.tentativas = vals.length;
  if (pergunta.id === 'q4') estado.gatilhos   = vals.length;
}

function totalPerguntas() { return PERGUNTAS.length; }

function proximaPergunta(indice) { return PERGUNTAS[indice] || null; }

/* ─── Nível da trava ────────────────────────────────────────────── */
function nivelTrava(estado) {
  const g = estado.gatilhos;
  const t = Math.min(estado.tentativas, 4);
  const score = (g * 2) + t;

  if (score <= 4) return {
    rot: 'Ativa',
    cor: '#d97706',
    idx: 42,
    txt: 'A Trava Insulínica está ativa no seu metabolismo. Esse ainda é o momento ideal para interromper, antes que o padrão se consolide ainda mais.'
  };
  if (score <= 8) return {
    rot: 'Intensa',
    cor: '#ea580c',
    idx: 68,
    txt: 'A Trava Insulínica está intensa. Seu corpo está no modo de guardar gordura durante a maior parte do dia, mesmo quando você come bem.'
  };
  return {
    rot: 'Crítica',
    cor: '#dc2626',
    idx: 90,
    txt: 'A Trava Insulínica está em nível crítico. Múltiplos gatilhos diários mantêm a insulina cronicamente elevada. O bloqueio de queima de gordura está ativo quase o tempo todo.'
  };
}

/* ─── Relatório ─────────────────────────────────────────────────── */
function gerarRelatorio(estado) {
  const nivel = nivelTrava(estado);
  const r = estado.respostas;
  const nome = estado.nome || '';

  const espelho = [];
  if (r.q2) espelho.push({ rot: 'Como você come hoje', val: r.q2.txt });
  if (r.q5) espelho.push({ rot: 'Quando come saudável por uma semana', val: r.q5.txt });
  if (r.q6) espelho.push({ rot: 'O quanto isso importa para você', val: r.q6.txt });

  const gatilhos = r.q4 ? r.q4.vals.map(v => GATILHOS_NOMES[v]).filter(Boolean) : [];

  const tentativas = r.q3 ? r.q3.vals : [];
  const falhas = tentativas.map(v => PORQUE_FALHOU[v]).filter(Boolean).slice(0, 2);

  return { nivel, nome, espelho, gatilhos, falhas };
}

/* ─── Export ────────────────────────────────────────────────────── */
global.MotorDestrava = {
  PERGUNTAS,
  criarEstado, pontuar, pontuarMulti,
  totalPerguntas, proximaPergunta,
  nivelTrava, gerarRelatorio
};

})(window);
