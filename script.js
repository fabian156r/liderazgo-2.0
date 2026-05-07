// Base de datos de preguntas
const questions = [
    {
        q: "1. ¿Qué es el liderazgo operativo?",
        options: [
            "Enfoque utilizado para gestionar la ejecución de las actividades diarias.",
            "Estrategia para definir la misión corporativa a largo plazo.",
            "Proceso exclusivo para autorizar presupuestos anuales.",
            "Método enfocado únicamente en la contratación de gerentes."
        ],
        correct: 0
    },
    {
        q: "2. ¿Cómo optimizan el tiempo los líderes operativos?",
        options: [
            "Trabajando horas extras y delegando sin supervisión.",
            "Reduciendo los tiempos de descanso del personal.",
            "Planificación eficaz, organización de los recursos y motivación del personal.",
            "Evitando las reuniones de equipo para ahorrar minutos."
        ],
        correct: 2
    },
    {
        q: "3. La cultura organizacional se conforma de valores, creencias y prácticas.",
        options: ["Verdadero", "Falso"],
        correct: 0
    },
    {
        q: "4. En el apartado de 'Alto desempeño', ¿qué se menciona sobre la innovación?",
        options: [
            "Se prohíbe terminantemente para evitar pérdidas financieras.",
            "Solo la alta dirección puede proponer e implementar nuevas ideas.",
            "Depende exclusivamente de la compra de tecnología de punta.",
            "Se fomenta permitiendo riesgos calculados y apoyando la experimentación."
        ],
        correct: 3
    },
    {
        q: "5. ¿En qué consiste la 'Mentalidad de Cadena' en el trabajo en equipo?",
        options: [
            "En que cada área trabaje de forma completamente aislada.",
            "En que las áreas estén comunicadas y comprendan los objetivos comunes.",
            "En obligar a los empleados a permanecer en su misma estación.",
            "En establecer una jerarquía autoritaria donde nadie opine."
        ],
        correct: 1
    },
    {
        q: "6. Su objetivo es buscar que entre equipos todos ganen, evitar que los equipos compitan entre sí. ¿De qué es este concepto?",
        options: [
            "Líder como mediador.",
            "Ruptura de comunicación.",
            "Gestión de desempeño.",
            "Mentalidad competitiva aislada."
        ],
        correct: 0
    },
    {
        q: "7. El liderazgo operativo se trata solo de dar órdenes y supervisar que se cumplan las tareas diarias.",
        options: ["Verdadero", "Falso"],
        correct: 1
    },
    {
        q: "8. ¿Qué abarca el manejo de personal en producción?",
        options: [
            "Selección del personal y su capacitación, evaluar competencias y valores.",
            "Exclusivamente el cálculo y pago de la nómina semanal.",
            "Solamente el mantenimiento preventivo de la maquinaria.",
            "El diseño de campañas publicitarias para los productos."
        ],
        correct: 0
    },
    {
        q: "9. ¿Qué implica encontrar al candidato ideal en el proceso de reclutamiento?",
        options: [
            "Contratar a la primera persona que entregue una solicitud.",
            "Buscar a un candidato que exija el menor salario posible.",
            "Analizar la adaptación cultural, el potencial de crecimiento y el currículum.",
            "Evaluar únicamente la cercanía de su domicilio a la empresa."
        ],
        correct: 2
    },
    {
        q: "10. ¿Cuál de los siguientes NO se menciona como parte del manejo de personal?",
        options: [
            "Evaluación de Desempeño.",
            "Planes de Carrera y Sucesión.",
            "Cálculo de costos de producción por unidad.",
            "Retención de Talento."
        ],
        correct: 2
    }
];

// Variables
let currentQuestionIndex = 0;
let score = 0;
let mainTimerInterval;
let readTimerInterval;
let timeLeft = 40;
let readTimeLeft = 5;
let participantName = "";
let userResults = []; 

// Referencias del DOM
const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');
const startBtn = document.getElementById('start-btn');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const timerDisplay = document.getElementById('timer-display');
const questionCounter = document.getElementById('question-counter');
const feedbackMessage = document.getElementById('feedback-message');
const readingMessage = document.getElementById('reading-message');
const downloadPdfBtn = document.getElementById('download-pdf-btn');
const restartBtn = document.getElementById('restart-btn');
const nameInput = document.getElementById('username');

// DOCUMENTACIÓN: Configuración de Contexto de Audio para generar sonidos sin archivos externos
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new AudioContext();
    }
}

// Función para reproducir sonidos
function playSound(type) {
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    if (type === 'correct') {
        // Sonido de Acierto (Campanilla alta)
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime); // Nota C5
        oscillator.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1); // Sube a E5
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
        oscillator.start(audioCtx.currentTime);
        oscillator.stop(audioCtx.currentTime + 0.5);
    } else {
        // Sonido de Error (Zumbido bajo)
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(150, audioCtx.currentTime); // Nota baja
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
        oscillator.start(audioCtx.currentTime);
        oscillator.stop(audioCtx.currentTime + 0.4);
    }
}

// Iniciar Cuestionario
startBtn.addEventListener('click', () => {
    participantName = nameInput.value.trim();
    if (!participantName) {
        alert("Por favor, ingresa tu nombre para comenzar.");
        return;
    }
    initAudio(); // Inicializamos el audio con la interacción del usuario
    startScreen.classList.remove('active');
    quizScreen.classList.add('active');
    startQuestionCycle();
});

// DOCUMENTACIÓN: Esta función maneja el ciclo de la pregunta: primero 5 segundos de lectura, luego muestra opciones.
function startQuestionCycle() {
    const currentQ = questions[currentQuestionIndex];
    questionText.textContent = currentQ.q;
    questionCounter.textContent = `Pregunta ${currentQuestionIndex + 1} de ${questions.length}`;
    
    // Ocultar opciones y feedback al inicio
    optionsContainer.innerHTML = '';
    optionsContainer.classList.add('hidden');
    feedbackMessage.classList.add('hidden');
    readingMessage.classList.remove('hidden');
    
    // Configurar temporizador de lectura
    readTimeLeft = 5;
    timerDisplay.className = 'reading-mode';
    timerDisplay.textContent = `Lectura: ${readTimeLeft}s`;
    
    clearInterval(mainTimerInterval);
    clearInterval(readTimerInterval);
    
    // Iniciar cuenta regresiva de lectura
    readTimerInterval = setInterval(() => {
        readTimeLeft--;
        timerDisplay.textContent = `Lectura: ${readTimeLeft}s`;
        
        if (readTimeLeft <= 0) {
            clearInterval(readTimerInterval);
            showOptionsAndStartTimer(currentQ);
        }
    }, 1000);
}

// Muestra las opciones y arranca el temporizador de 40s
function showOptionsAndStartTimer(currentQ) {
    readingMessage.classList.add('hidden');
    optionsContainer.classList.remove('hidden');
    
    // Crear botones
    currentQ.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.textContent = option;
        button.classList.add('option-btn');
        button.addEventListener('click', () => handleAnswer(index, button));
        optionsContainer.appendChild(button);
    });

    // Iniciar temporizador principal de 40s
    timeLeft = 40;
    timerDisplay.className = 'answering-mode';
    timerDisplay.textContent = `Tiempo: ${timeLeft}s`;
    
    mainTimerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = `Tiempo: ${timeLeft}s`;
        
        if (timeLeft <= 0) {
            clearInterval(mainTimerInterval);
            handleAnswer(-1, null); // Tiempo agotado
        }
    }, 1000);
}

// Manejar la respuesta
function handleAnswer(selectedIndex, selectedButton) {
    clearInterval(mainTimerInterval); // Detener reloj
    const currentQ = questions[currentQuestionIndex];
    const isCorrect = selectedIndex === currentQ.correct;
    
    // Bloquear botones
    const allButtons = optionsContainer.querySelectorAll('.option-btn');
    allButtons.forEach(btn => btn.disabled = true);

    userResults.push({
        pregunta: currentQ.q,
        respuestaUsuario: selectedIndex >= 0 ? currentQ.options[selectedIndex] : "Tiempo Agotado",
        respuestaCorrecta: currentQ.options[currentQ.correct],
        esCorrecto: isCorrect
    });

    feedbackMessage.classList.remove('hidden');
    feedbackMessage.className = 'feedback'; // Resetear clases

    if (isCorrect) {
        playSound('correct'); // Reproducir sonido acierto
        if(selectedButton) selectedButton.classList.add('correct-answer'); // Dispara "wobble"
        
        feedbackMessage.textContent = "¡Correcto!";
        feedbackMessage.classList.add('success');
        score++;
        
        confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#2ecc71', '#3498db', '#f1c40f', '#e74c3c']
        });

    } else {
        playSound('incorrect'); // Reproducir sonido error
        if(selectedButton) selectedButton.classList.add('wrong-answer'); // Dispara "shake"
        
        // Resaltar la correcta
        allButtons[currentQ.correct].classList.add('correct-answer');
        
        feedbackMessage.textContent = "Incorrecto. La respuesta correcta era: " + currentQ.options[currentQ.correct];
        feedbackMessage.classList.add('error');
    }

    // Pasar a la siguiente pregunta después de 4 segundos
    setTimeout(() => {
        currentQuestionIndex++;
        if (currentQuestionIndex < questions.length) {
            startQuestionCycle(); // Volver al ciclo de lectura
        } else {
            showResults();
        }
    }, 4000);
}

// Mostrar Resultados
function showResults() {
    quizScreen.classList.remove('active');
    resultScreen.classList.add('active');
    document.getElementById('final-score-text').textContent = 
        `${participantName}, tu puntuación final es: ${score} de ${questions.length}`;
}

// Generar PDF
downloadPdfBtn.addEventListener('click', () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text("Reporte de Resultados: Liderazgo Operativo", 15, 20);
    
    doc.setFontSize(12);
    doc.text(`Participante: ${participantName}`, 15, 30);
    doc.text(`Puntuación: ${score} / ${questions.length}`, 15, 38);
    
    let yPos = 50;
    
    userResults.forEach((result, index) => {
        if (yPos > 270) {
            doc.addPage();
            yPos = 20;
        }
        
        doc.setFont("helvetica", "bold");
        const splitTitle = doc.splitTextToSize(`${index + 1}. ${result.pregunta}`, 180);
        doc.text(splitTitle, 15, yPos);
        yPos += (splitTitle.length * 6);
        
        doc.setFont("helvetica", "normal");
        const status = result.esCorrecto ? "CORRECTO" : "INCORRECTO";
        doc.setTextColor(result.esCorrecto ? 0 : 255, result.esCorrecto ? 128 : 0, 0); 
        doc.text(`Resultado: ${status}`, 15, yPos);
        doc.setTextColor(0, 0, 0); 
        yPos += 7;
        
        const splitUserAns = doc.splitTextToSize(`Tu respuesta: ${result.respuestaUsuario}`, 180);
        doc.text(splitUserAns, 15, yPos);
        yPos += (splitUserAns.length * 6);

        if (!result.esCorrecto) {
            const splitCorrAns = doc.splitTextToSize(`Respuesta Correcta: ${result.respuestaCorrecta}`, 180);
            doc.text(splitCorrAns, 15, yPos);
            yPos += (splitCorrAns.length * 6);
        }
        yPos += 5; 
    });

    doc.save(`Resultados_${participantName.replace(/\s+/g, '_')}.pdf`);
});

// Reiniciar
restartBtn.addEventListener('click', () => {
    currentQuestionIndex = 0;
    score = 0;
    userResults = [];
    nameInput.value = '';
    resultScreen.classList.remove('active');
    startScreen.classList.add('active');
});