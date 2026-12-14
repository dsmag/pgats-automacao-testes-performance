import exec from 'k6/execution';

function gerarUsuarioUnico(runId) {
    const identificador = `${runId}_${exec.vu.idInTest}_${exec.vu.iterationInInstance}`;

    return {
        name: `Maga_${identificador}`,
        email: `Maga_${identificador}@teste.com`,
        password: '123456'
    };
}

export default gerarUsuarioUnico;