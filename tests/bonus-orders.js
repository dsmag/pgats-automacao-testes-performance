import exec from 'k6/execution';
import { check } from 'k6';
import { Trend, Rate, Counter } from 'k6/metrics';

import env from '../config/env.js';
import {
    autenticar,
    adicionarProdutoAoCarrinho,
    criarPedido
} from '../helpers/requests/orders.js';

const orderDuration = new Trend('orders_duration', true);
const orderFailed = new Rate('orders_failed');
const orderRequests = new Counter('orders_requests');
const orderApplicationErrors = new Counter('orders_application_errors');

export const options = {
    scenarios: {
        create_orders_load: {
            executor: 'ramping-arrival-rate',
            startRate: 1,
            timeUnit: '1s',
            preAllocatedVUs: 10,
            maxVUs: 20,
            stages: [
                { duration: '10s', target: 1 },
                { duration: '10s', target: 4 },
                { duration: '30s', target: 4 },
                { duration: '10s', target: 0 }
            ],
            gracefulStop: '5s'
        }
    },
    thresholds: {
        orders_duration: ['avg<400'],
        orders_failed: ['rate<0.01'],
        http_req_failed: ['rate<0.01'],
        dropped_iterations: ['count==0']
    }
};

export default function () {
    // A API de laboratório já semeia 99 usuários: cliente1...cliente99.
    // Cada VU usa uma conta própria para evitar concorrência no mesmo carrinho.
    const accountNumber = ((exec.vu.idInTest - 1) % 20) + 1;
    const email = `cliente${accountNumber}@ecommerce.local`;
    const password = '123456';

    const loginResponse = autenticar(env.baseUrl, email, password);
    const loginValid = check(loginResponse, {
        'POST login - status deve ser 200': (r) => r.status === 200,
        'POST login - deve retornar token': (r) => {
            try {
                return Boolean(r.json('token'));
            } catch (error) {
                return false;
            }
        }
    });

    if (!loginValid) {
        // Não envia operações sem autenticação válida.
        // A falha de login não é contabilizada como falha do POST /orders.
        return;
    }

    const token = loginResponse.json('token');

    // Produto válido e com estoque. Varia por iteração para reduzir
    // a chance de esgotar o estoque de um único produto.
    const productId = (exec.scenario.iterationInTest % 5000) + 1;

    const cartResponse = adicionarProdutoAoCarrinho(env.baseUrl, token, productId);
    const cartValid = check(cartResponse, {
        'POST cart - status deve ser 201': (r) => r.status === 201
    });

    if (!cartValid) {
        // Não envia POST /orders se o carrinho não foi preparado corretamente.
        // A falha de preparação não é contabilizada como falha do endpoint de pedidos.
        return;
    }

    const orderResponse = criarPedido(env.baseUrl, token);
    const orderValid = check(orderResponse, {
        'POST orders - status deve ser 201 ou 503': (r) =>
            r.status === 201 || r.status === 503,
        'POST orders - pedido criado quando não ocorre falha simulada': (r) =>
            r.status === 503 || (r.status === 201 && Boolean(r.json('id')))
    });

    orderDuration.add(orderResponse.timings.duration);
    orderFailed.add(orderResponse.status !== 201);
    orderRequests.add(1);

    if (orderResponse.status >= 500) {
        orderApplicationErrors.add(1);
    }
}
