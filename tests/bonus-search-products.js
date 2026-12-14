import { check } from 'k6';
import { Trend, Rate, Counter } from 'k6/metrics';

import env from '../config/env.js';
import { buscarProdutos } from '../helpers/requests/search-products.js';

const searchDuration = new Trend('search_products_duration', true);
const searchFailed = new Rate('search_products_failed');
const searchRequests = new Counter('search_products_requests');

export const options = {
    scenarios: {
        search_products_load: {
            executor: 'ramping-arrival-rate',
            startRate: 1,
            timeUnit: '1s',
            preAllocatedVUs: 125,
            maxVUs: 150,
            stages: [
                { duration: '10s', target: 1 },
                { duration: '10s', target: 61 },
                { duration: '30s', target: 65 },
                { duration: '10s', target: 0 }
            ],
            gracefulStop: '5s'
        }
    },
    thresholds: {
        search_products_duration: ['avg<400'],
        search_products_failed: ['rate<0.01'],
        http_req_failed: ['rate<0.01'],
        dropped_iterations: ['count==0']
    }
};

export default function () {
    const response = buscarProdutos(env.baseUrl, {
        page: 1,
        limit: 20,
        category: 'Electronics'
    });

    const valid = check(response, {
        'GET search products - status deve ser 200': (r) => r.status === 200,
        'GET search products - deve retornar lista de produtos': (r) => {
            try {
                const body = r.json();
                return body !== null && Array.isArray(body.items);
            } catch (error) {
                return false;
            }
        }
    });

    searchDuration.add(response.timings.duration);
    searchFailed.add(!valid);
    searchRequests.add(1);
}
