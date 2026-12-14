import http from 'k6/http';
import env from '../../config/env.js';

function registrarUsuario(usuario) {
    return http.post(
        `${env.baseUrl}/auth/register`,
        JSON.stringify(usuario),
        {
            headers: {
                'Content-Type': 'application/json'
            },
            tags: {
                name: 'POST_register'
            }
        }
    );
}

export default registrarUsuario;