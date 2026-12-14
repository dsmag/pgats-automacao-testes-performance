import { check } from 'k6';
import exec from 'k6/execution';
import { SharedArray } from 'k6/data';
import { Trend, Counter, Rate, Gauge } from 'k6/metrics';

import gerarUsuarioUnico from '../helpers/data/unique-data.js';
import registrarUsuario from '../helpers/requests/register.js';
import realizarLogin from '../helpers/requests/login.js';
import { consultarProdutos } from '../helpers/requests/products.js';
import adicionarItemCarrinho from '../helpers/requests/cart.js';

// Massa de dados externa
const filtrosProdutos = new SharedArray('produtos', () => {
    return JSON.parse(open('../fixtures/productsData.json'));
});

// Métricas customizadas - Register
const registerDuration = new Trend('register_duration');
const registerReqs = new Counter('register_reqs');
const registerFailed = new Rate('register_failed');
const registerBodyLength = new Gauge('register_body_length');

// Métricas customizadas - Login
const loginDuration = new Trend('login_duration');
const loginReqs = new Counter('login_reqs');
const loginFailed = new Rate('login_failed');
const loginBodyLength = new Gauge('login_body_length');

// Métricas customizadas - Products
const productsDuration = new Trend('products_duration');
const productsReqs = new Counter('products_reqs');
const productsFailed = new Rate('products_failed');
const productsBodyLength = new Gauge('products_body_length');

// Métricas customizadas - Cart
const cartDuration = new Trend('cart_duration');
const cartReqs = new Counter('cart_reqs');
const cartFailed = new Rate('cart_failed');
const cartBodyLength = new Gauge('cart_body_length');

// Configuração da carga
export const options = {
    scenarios: {
        open_model: {
            executor: 'ramping-arrival-rate',

            startRate: 1,
            timeUnit: '1s',

            preAllocatedVUs: 10,
            maxVUs: 15,

            stages: [
                { duration: '10s', target: 1 },
                { duration: '30s', target: 2 },
                { duration: '10s', target: 0 }
            ],

            gracefulStop: '5s'
        }
    },

    thresholds: {
        http_req_failed: ['rate<0.01'],

        register_duration: ['avg<400'],
        register_failed: ['rate<0.01'],

        login_duration: ['avg<400'],
        login_failed: ['rate<0.01'],

        products_duration: ['avg<400'],
        products_failed: ['rate<0.01'],

        cart_duration: ['avg<400'],
        cart_failed: ['rate<0.01'],

        dropped_iterations: ['count==0']
    }
};

// Setup
export function setup() {
    const runId = Date.now();

    return {
        runId: runId
    };
}

// Execução dos usuários virtuais
export default function (data) {

    // 1. Cadastro de usuário único
    const usuario = gerarUsuarioUnico(data.runId);

    const resRegister = registrarUsuario(usuario);

    if (resRegister.status !== 201) {
        console.error(
            `Falha no cadastro: status=${resRegister.status}, body=${resRegister.body}`
        );
    }

    check(resRegister, {
        'POST register - status deve ser 201': (r) => r.status === 201
    });

    registerDuration.add(resRegister.timings.duration);
    registerReqs.add(1);
    registerFailed.add(resRegister.status !== 201);
    registerBodyLength.add(resRegister.body.length);

    if (resRegister.status !== 201) {
        throw new Error('Falha ao cadastrar usuário.');
    }

    // 2. Login com o usuário recém-criado
    const resLogin = realizarLogin(
        usuario.email,
        usuario.password
    );

    const token = resLogin.json('token');

    check(resLogin, {
        'POST login - status deve ser 200': (r) => r.status === 200,
        'POST login - deve retornar token': () => !!token
    });

    loginDuration.add(resLogin.timings.duration);
    loginReqs.add(1);
    loginFailed.add(resLogin.status !== 200 || !token);
    loginBodyLength.add(resLogin.body.length);

    if (resLogin.status !== 200 || !token) {
        throw new Error('Falha no login. Token não retornado.');
    }

    // 3. Seleção dos filtros da massa de dados
    const indiceFiltro =
        exec.scenario.iterationInTest % filtrosProdutos.length;

    const filtro = filtrosProdutos[indiceFiltro];

    // 4. Consulta de produtos
    const resProdutos = consultarProdutos(filtro);

    const items = resProdutos.status === 200
        ? resProdutos.json('items')
        : [];

    const produtosDisponiveis = Array.isArray(items)
        ? items.filter(produto => Number(produto.stock) > 0)
        : [];

    check(resProdutos, {
        'GET products - status deve ser 200': (r) => r.status === 200,

        'GET products - deve retornar items': () =>
            Array.isArray(items),

        'GET products - deve possuir produto em estoque': () =>
            produtosDisponiveis.length > 0
    });

    productsDuration.add(resProdutos.timings.duration);
    productsReqs.add(1);
    productsFailed.add(
        resProdutos.status !== 200 ||
        !Array.isArray(items) ||
        produtosDisponiveis.length === 0
    );
    productsBodyLength.add(resProdutos.body.length);

    if (produtosDisponiveis.length === 0) {
        console.error(
            `Nenhum produto disponível. Resposta: ${resProdutos.body}`
        );
        return;
    }

    // 5. Seleção dinâmica de um produto
    const indiceProduto = Math.floor(
        Math.random() * produtosDisponiveis.length
    );

    const produtoSelecionado = produtosDisponiveis[indiceProduto];

    const productId = produtoSelecionado.id;

    // 6. Adição do produto ao carrinho
    const resCart = adicionarItemCarrinho(
        token,
        productId,
        1
    );

    check(resCart, {
        'POST cart - status deve ser 201': (r) => r.status === 201
    });

    cartDuration.add(resCart.timings.duration);
    cartReqs.add(1);
    cartFailed.add(resCart.status !== 201);
    cartBodyLength.add(resCart.body.length);
}