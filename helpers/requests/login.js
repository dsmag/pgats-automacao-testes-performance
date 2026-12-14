import http from 'k6/http';
import env from '../../config/env.js';

function realizarLogin(email, senha) {
    return http.post(
        `${env.baseUrl}/auth/login`,
        JSON.stringify({
            email: email,
            password: senha
        }),
        {
            headers: {
                'Content-Type': 'application/json'
            },
            tags: {
                name: 'POST_login'
            }
        }
    );
}

export default realizarLogin;