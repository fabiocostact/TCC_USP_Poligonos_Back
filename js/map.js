let map;
let datasetLayer;

const MapManager = {
    /**
     * Inicializa o mapa do Google
     */
    initMap: async () => {
        console.log("MapManager: Inicializando mapa...");
        
        // Importa a biblioteca de mapas
        const { Map } = await google.maps.importLibrary("maps");

        map = new Map(document.getElementById("map"), {
            center: CONFIG.CENTER,
            zoom: CONFIG.ZOOM,
            mapId: CONFIG.MAP_ID, // Obrigatório para Datasets
            disableDefaultUI: false,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: false
        });

        MapManager.initDatasetLayer();
        return map;
    },

    /**
     * Inicializa a camada de Dataset
     */
    initDatasetLayer: () => {
        if (!CONFIG.DATASET_ID || CONFIG.DATASET_ID === 'YOUR_DATASET_ID') {
            console.warn("MapManager: Dataset ID não configurado ou inválido. A camada de dataset não será carregada.");
            return;
        }
        
        console.log(`MapManager: Carregando Dataset Layer: ${CONFIG.DATASET_ID}`);
        
        // Obtém a camada de feature para o dataset
        // Nota: Isso requer que o Map ID esteja associado ao Dataset no Google Cloud Console
        datasetLayer = map.getDatasetFeatureLayer(CONFIG.DATASET_ID);
        
        // Aplica estilo aos pontos do dataset
        datasetLayer.style = (options) => {
            const datasetAttributes = options.feature.datasetAttributes;
            const status = datasetAttributes ? datasetAttributes['ParcelaPagamentoStatus'] : '';

            // Se Status for "Atrasado", cor vermelha (#FF0000), senão azul (#4285F4)
            const color = status === 'Pago' ?  '#008f399f' : '#ff0000a2';

            return {
                strokeColor: color,
                strokeWeight: 2,
                strokeOpacity: 1,
                fillColor: color,
                //fillOpacity: 0.5,
                pointRadius: 4, // Tamanho do ponto
            };
        };
        
        // Cria uma InfoWindow para exibir detalhes do dataset
        const infoWindow = new google.maps.InfoWindow();

        // Adicionar evento de clique nos pontos do dataset
        datasetLayer.addListener('click', (event) => {
            const feature = event.features[0];
            if (!feature) return;

            console.log("MapManager: Clique no dataset feature:", feature.datasetAttributes);
            
            const attrs = feature.datasetAttributes;
            // Ajuste as chaves 'Nome' e 'Telefone' conforme o nome real das colunas no seu Dataset
            const content = `
                <div class="popup-content">
                    <h3 style="margin-top:0; color: #333;">Detalhes do Cliente</h3>
                    <div style="margin-bottom: 5px;">
                        <strong>Nome:</strong> ${attrs['Nome'] || 'Não informado'}
                    </div>
                    <div style="margin-bottom: 5px;">
                        <strong>Inscrição</strong> ${attrs['ContratoInscricao'] || 'Não informado'}
                    </div>
                    <div style="margin-bottom: 5px;">
                        <strong>Número</strong> ${attrs['ContratoNumero'] || 'Não informado'}
                    </div>
                    <div style="margin-bottom: 5px;">
                        <strong>Telefone:</strong> ${attrs['Telefones'] || 'Não informado'}
                    </div>
                    <div>
                        <strong>Status:</strong> ${attrs['ParcelaPagamentoStatus'] || 'Não informado'}
                    </div>
                </div>
            `;

            infoWindow.setContent(content);
            infoWindow.setPosition(event.latLng);
            infoWindow.open(map);
        });
    },
    
    getMap: () => map
};