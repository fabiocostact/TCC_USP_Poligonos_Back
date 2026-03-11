// Elementos da UI
const btnDraw = document.getElementById('btn-draw');
const btnCancel = document.getElementById('btn-cancel');
const btnSave = document.getElementById('btn-save');
const btnClear = document.getElementById('btn-clear');

/**
 * Inicializa a aplicação
 */
async function initApp() {
    try {
        // Inicializa o mapa
        const map = await MapManager.initMap();
        
        // Inicializa o gerenciador de desenho
        await DrawingManagerWrapper.init(map);
        
        // Configura os eventos dos botões
        setupEventListeners();
        
        console.log("App: Inicializado com sucesso.");
    } catch (error) {
        console.error("App: Erro fatal ao inicializar aplicação:", error);
        alert("Erro ao carregar o Google Maps. Verifique o console e sua API Key.");
    }
}

/**
 * Configura os listeners dos botões
 */
function setupEventListeners() {
    // Botão Traçar Polígono
    btnDraw.addEventListener('click', () => {
        DrawingManagerWrapper.startDrawing();
        updateUIState('drawing');
    });

    // Botão Cancelar
    btnCancel.addEventListener('click', () => {
        DrawingManagerWrapper.cancelDrawing();
        updateUIState('default');
    });

    // Botão Salvar Polígono
    btnSave.addEventListener('click', () => {
        DrawingManagerWrapper.savePolygon();
        updateUIState('saved');
    });

    // Botão Limpar Mapa
    btnClear.addEventListener('click', () => {
        DrawingManagerWrapper.clearMap();
        updateUIState('default');
    });

    // Evento customizado vindo do DrawingManager
    document.addEventListener('polygon-completed', () => {
        updateUIState('completed');
    });
}

/**
 * Gerencia o estado dos botões da UI
 * @param {string} state - 'default', 'drawing', 'completed', 'saved'
 */
function updateUIState(state) {
    console.log(`UI: Estado alterado para: ${state}`);
    
    // Reset de todos os estados primeiro (opcional, mas seguro)
    btnDraw.disabled = false;
    btnCancel.disabled = true;
    btnSave.disabled = true;
    btnClear.disabled = false;

    switch (state) {
        case 'default':
            // Estado inicial: Apenas desenhar e limpar disponíveis
            btnDraw.disabled = false;
            btnCancel.disabled = true;
            btnSave.disabled = true;
            btnClear.disabled = false;
            break;
            
        case 'drawing':
            // Desenhando: Pode cancelar, não pode salvar ainda, não pode iniciar outro
            btnDraw.disabled = true;
            btnCancel.disabled = false;
            btnSave.disabled = true;
            btnClear.disabled = false; // Permite limpar tudo abruptamente
            break;
            
        case 'completed':
            // Polígono fechado: Pode salvar, pode limpar. Não pode cancelar (já acabou), não pode desenhar outro.
            btnDraw.disabled = true; 
            btnCancel.disabled = true;
            btnSave.disabled = false;
            btnClear.disabled = false;
            break;
            
        case 'saved':
            // Salvo: Popup aberto. Pode limpar para recomeçar.
            btnDraw.disabled = true;
            btnCancel.disabled = true;
            btnSave.disabled = true; // Já salvo
            btnClear.disabled = false;
            break;
    }
}

/**
 * Carrega o script do Google Maps dinamicamente
 */
function loadGoogleMaps() {
    if (CONFIG.API_KEY === 'YOUR_GOOGLE_MAPS_API_KEY') {
        alert("Por favor, configure sua API KEY no arquivo js/config.js");
    }

    const script = document.createElement('script');
    // v=beta é importante para funcionalidades mais recentes como Datasets
    script.src = `https://maps.googleapis.com/maps/api/js?key=${CONFIG.API_KEY}&v=beta&libraries=drawing,places`;
    script.async = true;
    script.defer = true;
    
    // Callback de carregamento
    script.onload = () => {
        console.log("Google Maps Script carregado.");
        initApp();
    };
    
    script.onerror = () => {
        console.error("Erro ao carregar script do Google Maps.");
        alert("Falha ao carregar Google Maps API.");
    };
    
    document.head.appendChild(script);
}

// Inicia o carregamento
loadGoogleMaps();