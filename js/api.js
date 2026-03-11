const ApiService = {
    /**
     * Realiza a primeira requisição
     */
    fetchData1: async (polygonString) => {
        console.log("API: Iniciando requisição 1 com polígono...");
        try {
            // Exemplo de API pública - Passando o polígono como query param
            const url = new URL('http://localhost:8000/customers/saf/area');
            url.searchParams.append('polygon', polygonString);
            console.log("URL da requisição 1:", url.toString());

            const response = await fetch(url.toString());
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            
            console.log("API: Requisição 1 completada.");
            console.log("Dados recebidos da API 1:", data);

            // Mapeando o retorno para o formato que a UI espera
            return { type: "Consulta na base de Clientes", value: data };
        } catch (error) {
            console.error("API: Falha na requisição 1", error); 
            return { type: "Erro API 1", value: "Falha ao carregar" };
        }
    },

    /**
     * Realiza a segunda requisição
     */
    fetchData2: async (polygonString) => {
        console.log("API: Iniciando requisição 2 com polígono...");
        try {
            // Exemplo de API pública - Passando o polígono como query param
            const url = new URL('http://localhost:8000/ibge/ba/addresses/area');
            url.searchParams.append('polygon', polygonString);
            console.log("URL da requisição 2:", url.toString());

            const response = await fetch(url.toString());
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();

            console.log("API: Requisição 2 completada.");
            console.log("Dados recebidos da API 2:", data);
            
            // Mapeando o retorno para o formato que a UI espera
            return { type: "Consulta na base IBGE", value: data };
        } catch (error) {
            console.error("API: Falha na requisição 2", error);
            return { type: "Erro API 2", value: "Falha ao carregar" };
        }
    },

    /**
     * Executa as requisições em paralelo
     */
    getDataParallel: async (polygonString) => {
        console.log("API: Iniciando requisições paralelas...");
        try {
            const [result1, result2] = await Promise.all([
                ApiService.fetchData1(polygonString),
                ApiService.fetchData2(polygonString)
            ]);
            console.log("API: Ambas as requisições terminaram.");
            return { result1, result2 };
        } catch (error) {
            console.error("API: Erro nas requisições", error);
            throw error;
        }
    },

    /**
     * Formata o conteúdo HTML do popup
     */
        formatPopupContent: (data) => {
        console.log("API: Formatando conteúdo do popup...");

        // Gera HTML para a lista de clientes por status
        const listHtml1 = Array.isArray(data.result1.value)
            ? data.result1.value.map((item, idx) => {
                const status = item.status ?? "N/D";
                const clientes = item.clientes ?? 0;
                return `<li><strong>${clientes}</strong> clientes com status <strong>${status}</strong></li>`;
              }).join("")
            : `<li>Dados indisponíveis</li>`;

        // Gera HTML para a lista de endereços por tipo
        const listHtml2 = Array.isArray(data.result2.value)
            ? data.result2.value.map((item, idx) => {
                const especie = item.especie ?? "N/D";
                const enderecos = item.enderecos ?? 0;
                return `<li><strong>${enderecos}</strong> endereços do tipo <strong>${especie}</strong></li>`;
              }).join("")
            : `<li>Dados indisponíveis</li>`;

        return `
            <div class="popup-content">
                <h3 style="margin-top:0; color: #333;">Dados da Região</h3>
                <div style="margin-bottom: 8px;">
                    <strong>${data.result1.type}:</strong>
                    <ul style="padding-left: 18px; margin: 6px 0;">
                        ${listHtml1}
                    </ul>
                </div>
                <div style="margin-bottom: 8px;">
                    <strong>${data.result2.type}:</strong>
                    <ul style="padding-left: 18px; margin: 6px 0;">
                        ${listHtml2}
                    </ul>
                </div>
            </div>
        `;
    }
};