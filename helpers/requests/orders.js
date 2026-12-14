import http from 'k6/http';

export function autenticar(baseUrl, email, password) {
    return http.post(
        `${baseUrl}/auth/login`,
        JSON.stringify({ email, password }),
        {
            headers: { 'Content-Type': 'application/json', accept: 'application/json' },
            tags: { name: 'POST /auth/login' }
        }
    );
}

export function adicionarProdutoAoCarrinho(baseUrl, token, productId) {
    return http.post(
        `${baseUrl}/cart/items`,
        JSON.stringify({ productId, quantity: 1 }),
        {
            headers: {
                'Content-Type': 'application/json',
                accept: 'application/json',
                Authorization: `Bearer ${token}`
            },
            tags: { name: 'POST /cart/items' }
        }
    );
}

export function criarPedido(baseUrl, token) {
    return http.post(
        `${baseUrl}/orders`,
        null,
        {
            headers: {
                accept: 'application/json',
                Authorization: `Bearer ${token}`
            },
            tags: { name: 'POST /orders' }
        }
    );
}
