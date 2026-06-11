// =======================================
// ELEMENTOS DA PÁGINA
// =======================================

const btnSortear = document.getElementById("btn-sortear");
const btnCopiar = document.getElementById("btn-copiar");
const btnLimparHistorico = document.getElementById("btn-limpar-historico");

const campoInicio = document.getElementById("inicio");
const campoFim = document.getElementById("fim");
const campoQuantidade = document.getElementById("quantidade");
const checkRepetir = document.getElementById("repetir");

const numeroSorteado = document.getElementById("numero-sorteado");
const listaHistorico = document.getElementById("lista-historico");

// =======================================
// FUNÇÕES AUXILIARES
// =======================================

function gerarNumero(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// =======================================
// HISTÓRICO
// =======================================

function salvarHistorico() {
    localStorage.setItem(
        "historicoSorteios",
        listaHistorico.innerHTML
    );
}

function carregarHistorico() {
    const historico = localStorage.getItem("historicoSorteios");

    if (historico) {
        listaHistorico.innerHTML = historico;
    }
}

function adicionarHistorico(resultado) {

    if (
        listaHistorico.children.length === 1 &&
        listaHistorico.children[0].textContent === "Nenhum sorteio realizado."
    ) {
        listaHistorico.innerHTML = "";
    }

    const item = document.createElement("li");

    const agora = new Date();

    const horario = agora.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });

    item.textContent = `${horario} • ${resultado}`;

    listaHistorico.prepend(item);

    while (listaHistorico.children.length > 10) {
        listaHistorico.removeChild(listaHistorico.lastChild);
    }

    salvarHistorico();
}

// =======================================
// ANIMAÇÕES
// =======================================

function animarResultado() {
    numeroSorteado.classList.add("resultado-final");

    setTimeout(() => {
        numeroSorteado.classList.remove("resultado-final");
    }, 700);
}

function dispararConfetes() {

    const duracao = 2500;
    const fim = Date.now() + duracao;

    (function frame() {

        confetti({
            particleCount: 4,
            angle: 60,
            spread: 60,
            origin: { x: 0 }
        });

        confetti({
            particleCount: 4,
            angle: 120,
            spread: 60,
            origin: { x: 1 }
        });

        if (Date.now() < fim) {
            requestAnimationFrame(frame);
        }

    })();
}

// =======================================
// BOTÃO SORTEAR
// =======================================

btnSortear.addEventListener("click", () => {

    const inicio = parseInt(campoInicio.value);
    const fim = parseInt(campoFim.value);
    const quantidade = parseInt(campoQuantidade.value) || 1;
    const naoRepetir = checkRepetir.checked;

    // Validações
    if (isNaN(inicio) || isNaN(fim)) {
        alert("Preencha os campos Número Inicial e Número Final.");
        return;
    }

    if (inicio >= fim) {
        alert("O Número Inicial deve ser menor que o Número Final.");
        return;
    }

    const totalDisponivel = fim - inicio + 1;

    if (naoRepetir && quantidade > totalDisponivel) {
        alert("A quantidade solicitada é maior que os números disponíveis.");
        return;
    }

    btnSortear.disabled = true;
    btnSortear.textContent = "🎰 Girando a Roleta...";

    numeroSorteado.classList.add("girando");

    let velocidade = 40;
    const velocidadeMaxima = 250;

    function girarRoleta() {

        let numerosTemp = [];

        while (numerosTemp.length < quantidade) {
            const numero = gerarNumero(inicio, fim);

            if (!naoRepetir || !numerosTemp.includes(numero)) {
                numerosTemp.push(numero);
            }
        }

        numeroSorteado.textContent = numerosTemp.join(" - ");

        velocidade += 15;

        if (velocidade < velocidadeMaxima) {

            setTimeout(girarRoleta, velocidade);

        } else {

            numeroSorteado.classList.remove("girando");

            let numerosFinais = [];

            while (numerosFinais.length < quantidade) {
                const numero = gerarNumero(inicio, fim);

                if (!naoRepetir || !numerosFinais.includes(numero)) {
                    numerosFinais.push(numero);
                }
            }

            const resultadoFinal = numerosFinais.join(" - ");

            numeroSorteado.textContent = resultadoFinal;

            // Efeitos
            animarResultado();
            dispararConfetes();

            // Histórico
            adicionarHistorico(resultadoFinal);

            // Reativa botão
            btnSortear.disabled = false;
            btnSortear.textContent = "🎲 Sortear Agora";
        }
    }

    girarRoleta();

});

// =======================================
// BOTÃO COPIAR
// =======================================

btnCopiar.addEventListener("click", () => {

    const texto = numeroSorteado.textContent.trim();

    if (texto === "?" || texto === "") {
        alert("Realize um sorteio antes de copiar.");
        return;
    }

    if (navigator.clipboard && window.isSecureContext) {

        navigator.clipboard.writeText(texto)
            .then(() => {

                btnCopiar.textContent = "✅ Copiado!";

                setTimeout(() => {
                    btnCopiar.textContent = "📋 Copiar Resultado";
                }, 2000);

            });

    } else {

        const areaTexto = document.createElement("textarea");

        areaTexto.value = texto;
        areaTexto.style.position = "fixed";
        areaTexto.style.left = "-9999px";

        document.body.appendChild(areaTexto);

        areaTexto.focus();
        areaTexto.select();

        document.execCommand("copy");

        document.body.removeChild(areaTexto);

        btnCopiar.textContent = "✅ Copiado!";

        setTimeout(() => {
            btnCopiar.textContent = "📋 Copiar Resultado";
        }, 2000);
    }

});

// =======================================
// LIMPAR HISTÓRICO
// =======================================

btnLimparHistorico.addEventListener("click", () => {

    listaHistorico.innerHTML = "<li>Nenhum sorteio realizado.</li>";

    salvarHistorico();

});

// =======================================
// INICIALIZAÇÃO
// =======================================

carregarHistorico();

// Valor inicial exibido
numeroSorteado.textContent = "?";