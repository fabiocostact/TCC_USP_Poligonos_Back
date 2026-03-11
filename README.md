# Projeto Google Maps Polygon com Datasets

Este projeto é uma Prova de Conceito (PoC) que integra Google Maps, Datasets API e ferramentas de desenho de polígonos.

## Estrutura de Arquivos

- `index.html`: Arquivo principal.
- `css/style.css`: Estilos da aplicação e toolbar.
- `js/config.js`: Arquivo de configuração (Chaves de API).
- `js/map.js`: Lógica de inicialização do mapa e camada de Datasets.
- `js/drawing.js`: Lógica de desenho, gerenciamento de polígonos e popup.
- `js/api.js`: Simulação de chamadas de API paralelas.
- `js/main.js`: Ponto de entrada e controle da Interface de Usuário (UI).

## Pré-requisitos

1. Uma **Google Maps API Key** válida.
2. Um **Map ID** criado no Google Cloud Console (tipo JavaScript Vector Map).
3. Um **Dataset** criado no Google Maps Platform e associado ao Map ID.

## Configuração

1. Abra o arquivo `frontend/js/config.js`.
2. Substitua `'YOUR_GOOGLE_MAPS_API_KEY'` pela sua chave de API.
3. Substitua `'YOUR_MAP_ID'` pelo ID do seu mapa.
4. Substitua `'YOUR_DATASET_ID'` pelo ID do seu dataset.

## Como Executar

Devido às políticas de segurança dos navegadores (CORS) e da API do Google Maps, é altamente recomendável rodar este projeto através de um servidor web local, e não abrindo o arquivo diretamente.

Ou use qualquer extensão de "Live Server" do VS Code.