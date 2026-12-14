import http from 'k6/http';
import env from '../../config/env.js';

export function consultarProdutos() {
    return http.get(
        `${env.baseUrl}/products`,
        {
            tags: {
                name: 'GET /products'
            }
        }
    );
}