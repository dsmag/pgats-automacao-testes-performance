
import http from 'k6/http';

export function buscarProdutos(baseUrl, params = {}) {
    const query = Object.entries(params)
        .map(([key, value]) =>
            `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
        )
        .join('&');

    const url = query
        ? `${baseUrl}/search/products?${query}`
        : `${baseUrl}/search/products`;

    return http.get(url, {
        headers: { accept: 'application/json' },
        tags: { name: 'GET /search/products' }
    });
}
