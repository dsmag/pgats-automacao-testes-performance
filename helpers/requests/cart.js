import http from 'k6/http';
import env from '../../config/env.js';

function adicionarItemCarrinho(token, productId, quantity) {
    return http.post(
        `${env.baseUrl}/cart/items`,
        JSON.stringify({
            productId: productId,
            quantity: quantity
        }),
        {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            tags: {
                name: 'POST_cart_items'
            }
        }
    );
}

export default adicionarItemCarrinho;