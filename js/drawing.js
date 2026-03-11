let drawingManager;
let currentPolygon = null;
let infoWindow = null;

const DrawingManagerWrapper = {
    /**
     * Inicializa o Drawing Manager
     */
    init: async (map) => {
        console.log("DrawingManager: Inicializando...");
        const { DrawingManager } = await google.maps.importLibrary("drawing");

        drawingManager = new DrawingManager({
            drawingMode: null, // Começa sem modo de desenho
            drawingControl: false, // Usaremos nossos próprios botões
            polygonOptions: {
                fillColor: "#33b818ff",
                fillOpacity: 0.3,
                strokeWeight: 2,
                strokeColor: "#33b818ff",
                clickable: true,
                editable: false,
                zIndex: 1
            }
        });

        drawingManager.setMap(map);

        // Evento disparado quando um polígono é completado
        google.maps.event.addListener(drawingManager, 'polygoncomplete', (polygon) => {
            console.log("DrawingManager: Polígono completado.");
            DrawingManagerWrapper.handlePolygonComplete(polygon);
        });
    },

    /**
     * Inicia o modo de desenho de polígono
     */
    startDrawing: () => {
        console.log("DrawingManager: Iniciando desenho...");
        DrawingManagerWrapper.clearMap(); // Limpa anterior se houver
        drawingManager.setDrawingMode(google.maps.drawing.OverlayType.POLYGON);
    },

    /**
     * Cancela o desenho atual
     */
    cancelDrawing: () => {
        console.log("DrawingManager: Cancelando desenho...");
        drawingManager.setDrawingMode(null);
        DrawingManagerWrapper.clearMap();
    },

    /**
     * Lida com a conclusão do desenho do polígono
     */
    handlePolygonComplete: (polygon) => {
        currentPolygon = polygon;
        drawingManager.setDrawingMode(null); // Para de desenhar
        
        // Dispara evento para a UI saber que o polígono foi completado
        document.dispatchEvent(new CustomEvent('polygon-completed'));
    },

    /**
     * Limpa o mapa (polígonos e popups)
     */
    clearMap: () => {
        console.log("DrawingManager: Limpando mapa...");
        if (currentPolygon) {
            currentPolygon.setMap(null);
            currentPolygon = null;
        }
        if (infoWindow) {
            infoWindow.close();
            infoWindow = null;
        }
        drawingManager.setDrawingMode(null);
    },

    /**
     * Salva o polígono e abre o popup
     */
    savePolygon: async () => {
        if (!currentPolygon) return;
        console.log("DrawingManager: Salvando polígono...");

        // Calcula o centro do polígono para posicionar o popup
        const path = currentPolygon.getPath();
        const bounds = new google.maps.LatLngBounds();
        
        // Extrai coordenadas para string formatada: lng lat, lng lat...
        const coordinates = [];
        path.forEach(p => {
            bounds.extend(p);
            coordinates.push(`${p.lng()} ${p.lat()}`);
        });
        
        // Fecha o polígono repetindo o primeiro ponto
        if (coordinates.length > 0) {
            coordinates.push(coordinates[0]);
        }
        
        const polygonString = coordinates.join(',');
        console.log("DrawingManager: Polígono formatado:", polygonString);

        const center = bounds.getCenter();

        // Abre o Popup com estado de carregamento
        infoWindow = new google.maps.InfoWindow({
            content: "<div class='popup-content'>Carregando Dados...</div>",
            position: center
        });
        infoWindow.open(MapManager.getMap());

        // Chama a API
        try {
            const data = await ApiService.getDataParallel(polygonString);
            const content = ApiService.formatPopupContent(data);
            
            // Verifica se o popup ainda está aberto antes de atualizar
            if (infoWindow) {
                infoWindow.setContent(content);
                console.log("DrawingManager: Popup atualizado com dados.");
            }
        } catch (e) {
            if (infoWindow) {
                infoWindow.setContent("<div class='popup-content'>Erro ao carregar dados.</div>");
            }
            console.error("DrawingManager: Erro ao salvar/carregar dados", e);
        }
    }
};