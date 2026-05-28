const tabuleiro = document.getElementById("tabuleiro");
const statusTexto = document.getElementById("status");
const faseTexto = document.getElementById("fase");

let jogo = ["", "", "", "", "", "", "", "", ""];
let fase = 0; 
let ativo = true;

const fases = ["Fácil", "Médio", "Difícil"];

const winComb = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

// criar tabuleiro
function criarTabuleiro() {
  tabuleiro.innerHTML = "";

  jogo.forEach((_, i) => {
    const celula = document.createElement("div");
    celula.classList.add("celula");
    celula.addEventListener("click", () => jogar(i));
    tabuleiro.appendChild(celula);
  });
}

// jogada do jogador
function jogar(i) {
  if (jogo[i] !== "" || !ativo) return;

  jogo[i] = "X";
  atualizar();

  if (checar("X")) return vencer();

  if (empate()) return tratarEmpate();

  mostrarIAPensando();

  setTimeout(() => {
    jogadaIA();
    if (ativo) statusTexto.textContent = "Sua vez (X)";
  }, 900);
}

// IA pensando animado
function mostrarIAPensando() {
  let dots = 0;

  statusTexto.textContent = "IA pensando";

  const anim = setInterval(() => {
    dots = (dots + 1) % 4;
    statusTexto.textContent = "IA pensando" + ".".repeat(dots);
  }, 300);

  setTimeout(() => {
    clearInterval(anim);
  }, 850);
}

// IA
function jogadaIA() {
  let movimento;

  if (fase === 0) {
    let livres = jogo.map((v,i)=> v===""?i:null).filter(v=>v!==null);
    movimento = livres[Math.floor(Math.random()*livres.length)];
  }

  else if (fase === 1) {
    movimento = melhorJogada();
  }

  else {
    movimento = minimax(jogo, "O").index;
  }

  jogo[movimento] = "O";
  atualizar();

  if (checar("O")) return derrota();

  if (empate()) return tratarEmpate();
}

// empate (NÃO perde fase)
function tratarEmpate() {
  statusTexto.textContent = "Empate! Tente novamente";

  setTimeout(() => {
    jogo = ["","","","","","","","",""];
    ativo = true;
    criarTabuleiro();
    statusTexto.textContent = "Sua vez (X)";
  }, 1200);
}

// vitória (avança fase)
function vencer() {
  fase++;

  if (fase > 2) {
    fim("🏆 Você zerou o jogo!");
    return;
  }

  jogo = ["","","","","","","","",""];
  faseTexto.textContent = "Fase: " + fases[fase];
  statusTexto.textContent = "Você venceu! Próxima fase...";
  criarTabuleiro();
}

// derrota (reinicia tudo)
function derrota() {
  statusTexto.textContent = "💀 IA venceu! Reiniciando...";

  setTimeout(() => {
    reiniciar();
  }, 1500);
}

// IA média
function melhorJogada() {
  for (let i = 0; i < 9; i++) {
    if (jogo[i] === "") {
      jogo[i] = "O";
      if (checar("O")) { jogo[i] = ""; return i; }
      jogo[i] = "";
    }
  }

  for (let i = 0; i < 9; i++) {
    if (jogo[i] === "") {
      jogo[i] = "X";
      if (checar("X")) { jogo[i] = ""; return i; }
      jogo[i] = "";
    }
  }

  return jogo.findIndex(v => v === "");
}

// minimax difícil
function minimax(tab, player) {
  let livres = tab.map((v,i)=> v===""?i:null).filter(v=>v!==null);

  if (checar("X")) return {score:-10};
  if (checar("O")) return {score:10};
  if (livres.length === 0) return {score:0};

  let moves = [];

  for (let i of livres) {
    let move = {};
    move.index = i;
    tab[i] = player;

    let result = minimax(tab, player === "O" ? "X" : "O");
    move.score = result.score;

    tab[i] = "";
    moves.push(move);
  }

  let bestMove;

  if (player === "O") {
    let bestScore = -Infinity;
    moves.forEach((m, i) => {
      if (m.score > bestScore) {
        bestScore = m.score;
        bestMove = i;
      }
    });
  } else {
    let bestScore = Infinity;
    moves.forEach((m, i) => {
      if (m.score < bestScore) {
        bestScore = m.score;
        bestMove = i;
      }
    });
  }

  return moves[bestMove];
}

// atualizar tela
function atualizar() {
  [...tabuleiro.children].forEach((c,i)=> c.textContent = jogo[i]);
}

// empate check
function empate() {
  return jogo.every(c => c !== "");
}

// vitória check
function checar(p) {
  return winComb.some(c => c.every(i => jogo[i] === p));
}

// reiniciar jogo completo
function reiniciar() {
  jogo = ["","","","","","","","",""];
  fase = 0;
  ativo = true;

  faseTexto.textContent = "Fase: Fácil";
  statusTexto.textContent = "Sua vez (X)";

  criarTabuleiro();
}

// iniciar
criarTabuleiro();