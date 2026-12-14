# PGATS – Automação de Testes de Performance

Projeto desenvolvido como atividade prática de automação de testes de performance, utilizando **k6**, JavaScript e uma API de e-commerce disponibilizada pelo professor.

------------------------------------------------------

## 1. Instrução da atividade

Trabalho – Desafio de Testes de Performance com K6
Implemente um projeto de teste de performance utilizando K6.

Você deve utilizar no seu teste os conceitos abaixo:

-   Rampup e Rampdown (stages)
-   Think Time (sleep)
-   Checks
-   Thresholds
-   Geração dinâmica de dados para cadastros com informações que não podem ser repetidas (exemplo: geração de dados únicos para cadastrar um usuário ou pet)
-   Reaproveitamento de dados de outra request (exemplo: utilização de um token de autenticação gerado em outra request)
-   Variáveis de ambiente
-   Leitura e utilização de massa de dados de teste de arquivo externo através de shared array (Data Driven Test)
-   Uso da função "setup"
-   Criação de métricas customizadas
-   Aplicação de carga com modelo fechado (carga baseada em quantidade de usuários virtuais)
-   Aplicação de carga com modelo aberto (carga baseada em um throughput)
-   Modularização de testes

==> O README.md do projeto deve conter uma explicação onde cada conceito acima foi aplicado no código.

==> Você pode criar esse teste em uma API sua ou na API de eCommerce a ser disponibilizada. Ou então, você pode criar esse teste na API de PETs que usamos na aula. Mas se fizer na API de PETs, você perde 1 ponto.
Api de eCommerce: https://github.com/tiagotaq/ecommerce_performance_lab_api

Atenção! Se o conceito tiver sido implementado no teste e não houver a explicação dele no README.md, você perderá pontos!

==> Bônus

Se usar a API de eCommerce disponibilizada, essa API tem alguns endpoints com uma lentidão e erros acima do esperado. Se encontrar pelo menos 2 deles, você ganha 1 ponto.

- SLO (valores esperados para todos os endpoints da API): 
-   Latência/Duração média das requests de até 400ms
-   1% de erros (erros da aplicação mesmo, não erros causados pelo teste ao enviar uma requisição inválida)

Se identificar pelo menos 2 endpoints que apresentem latência/duração média superior a 400 ms e/ou taxa de erros superior a 1%, você ganha 1 ponto adicional.

==> Entregáveis

1) URL do repositório do projeto no GitHub
2) Arquivo html do web dashboard de uma execução do teste
3) (Bônus) Um documento com uma explicação, prints, relatórios, trechos 

------------------------------------------------------

## 2. API escolhida

Foi utilizada a **API de e-commerce disponibilizada pelo professor**: https://github.com/tiagotaq/ecommerce_performance_lab_api

O fluxo executado em cada iteração é:

1.  Cadastrar um novo usuário, com dados únicos.
2.  Fazer login com os dados desse usuário e obter o token.
3.  Consultar os produtos disponíveis.
4.  Selecionar um produto com estoque.
5.  Adicionar o produto ao carrinho, enviando o token no cabeçalho da
    requisição.

Esse fluxo é executado nos modelos de carga fechado e aberto.

------------------------------------------------------------------------

## 3. Conceitos e exemplos de aplicação

-   **Ramp-up e Ramp-down (`stages`):** aumentam e reduzem a carga
    gradualmente durante o teste.\
    **Exemplo:** os dois modelos utilizam `stages` para controlar o
    aumento, a manutenção e a redução da carga.

-   **Think Time (`sleep`):** é a pausa intencional entre ações,
    utilizada para simular o tempo de interação de um usuário real.\
    **Exemplo:** no `closed-model.js`, foi utilizado `sleep(1)` ao final
    de cada iteração. No modelo aberto, não foi utilizado `sleep`, pois
    a chegada das iterações é controlada pelo executor
    `ramping-arrival-rate`.

-   **Checks:** verificam se as respostas atendem às condições
    esperadas.\
    **Exemplo:** foram feitas validações dos status HTTP: cadastro
    `201`, login `200`, consulta de produtos `200` e adição ao carrinho
    `201`. Também são verificadas a existência da lista de produtos, de
    um produto com estoque e do token de autenticação.

-   **Thresholds:** definem limites para considerar o teste aprovado ou
    reprovado.\
    **Exemplo:** foi configurada duração média inferior a `400 ms` e
    taxa de falhas inferior a `1%` para as operações. No modelo aberto,
    também foi definido o limite `dropped_iterations: ['count==0']`,
    para verificar se houve iterações descartadas.

-   **Geração dinâmica de dados únicos:** cria dados diferentes para
    evitar duplicidade nos cadastros.\
    **Exemplo:** `helpers/data/unique-data.js` gera os dados do usuário,
    incluindo um e-mail único para cada iteração.

-   **Reaproveitamento de dados de outra requisição:** utiliza uma
    informação retornada anteriormente em uma nova requisição.\
    **Exemplo:** o token retornado pelo endpoint de login é enviado no
    cabeçalho da requisição `POST /cart/itens`.

-   **Variáveis de ambiente:** permitem configurar valores sem deixá-los
    fixos nos scripts.\
    **Exemplo:** `config/env.js` utiliza `__ENV.BASE_URL` para definir a
    URL da API, com um endereço padrão caso a variável não seja
    informada.

-   **Massa de dados e `SharedArray` (Data Driven Test):** permite
    carregar dados externos e utilizá-los durante os testes.\
    **Exemplo:** `fixtures/productsData.json` contém os dados de teste,
    carregados por meio de `SharedArray` para utilização nas consultas
    de produtos.

-   **Função `setup()`:** é executada uma única vez antes do início das
    iterações e permite preparar informações que serão compartilhadas
    com os usuários virtuais.\
    **Exemplo:** nos dois modelos, a função `setup()` gera um
    identificador (`runId`) e o retorna. Esse identificador é recebido
    pelas iterações e utilizado na geração dos dados únicos dos
    usuários.

-   **Métricas customizadas:** permitem acompanhar indicadores
    específicos de cada requisição.\
    **Exemplo:** foram utilizadas métricas `Trend` para duração,
    `Counter` para quantidade de requisições, `Rate` para taxa de falhas
    e `Gauge` para tamanho do corpo da resposta. Elas acompanham
    separadamente as operações de cadastro, login, produtos e carrinho.

-   **Modelo de carga fechado (Closed Model):** controla a quantidade de
    usuários virtuais. Cada VU inicia uma nova iteração após terminar a
    anterior.\
    **Exemplo:** `closed-model.js` utiliza o executor `ramping-vus`, com
    aumento gradual até 5 VUs.

-   **Modelo de carga aberto (Open Model):** controla a taxa de chegada
    das iterações, independentemente do tempo de resposta da API.\
    **Exemplo:** `open-model.js` utiliza `ramping-arrival-rate`, com
    taxa de chegada configurada em estágios e limite de VUs para atender
    à carga.

-   **Modularização:** divide o código em arquivos com responsabilidades
    específicas, facilitando a manutenção e o reaproveitamento.\
    **Exemplo:** as requisições foram separadas em `register.js`,
    `login.js`, `products.js` e `cart.js`; a geração de usuários fica em
    `unique-data.js`, e os dois modelos reutilizam esses helpers.

------------------------------------------------------------------------

## 4. Endpoints utilizados

| Método | Endpoint | Finalidade |
|:---|:---|:---|
| `POST` | `/auth/register` | Cadastrar um novo usuário |
| `POST` | `/auth/login` | Autenticar o usuário e obter o token |
| `GET` | `/products` | Consultar os produtos |
| `POST` | `/cart/itens` | Adicionar um produto disponível ao carrinho |

O produto enviado ao carrinho é selecionado a partir da resposta do
`GET /products`, considerando o estoque disponível. O token obtido no
login é enviado na requisição de adição ao carrinho.

------------------------------------------------------------------------

## 5. Estrutura do projeto

```text
pgats-automacao-testes-performance/
│
├── config/
│   └── env.js
│
├── fixtures/
│   └── productsData.json
│
├── helpers/
│   ├── data/
│   │   └── unique-data.js
│   │
│   └── requests/
│       ├── cart.js
│       ├── login.js
│       ├── products.js
│       ├── register.js
│       ├── orders.js
│       └── search-products.js
│
├── reports/
│   ├── closed-model.html
│   ├── open-model.html
│   ├── bonus-search-products.html
│   └── bonus-orders.html
│
├── tests/
│   ├── closed-model.js
│   ├── open-model.js
│   ├── bonus-search-products.js
│   └── bonus-orders.js
│
└── README.md
```

### Organização das pastas

- **config:** concentra as configurações e variáveis de ambiente.
- **fixtures:** armazena os arquivos de massa de dados.
- **helpers/data:** contém funções de geração e preparação de dados.
- **helpers/requests:** concentra as funções responsáveis pelas requisições HTTP.
- **reports:** armazena os relatórios HTML gerados pelo k6.
- **tests:** contém os scripts dos modelos de carga fechado, aberto e dos testes de bônus.

------------------------------------------------------------------------

## 6. Como executar

**Pré-requisitos:** k6 instalado e API de e-commerce rodando localmente.

Na raiz do repositório, execute:

**Modelo fechado**

``` bash
k6 run tests/closed-model.js
```

**Modelo aberto**

``` bash
k6 run tests/open-model.js
```

A URL da API pode ser configurada pela variável de ambiente `BASE_URL`.
Caso não seja informada, será utilizado o valor padrão definido em
`config/env.js`.

------------------------------------------------------------------------

## 7. Geração dos Web Dashboards

O k6 permite gerar relatórios HTML com gráficos e informações sobre a
execução dos testes por meio do Web Dashboard.

Os relatórios foram gerados separadamente para cada modelo, utilizando
as variáveis de ambiente `K6_WEB_DASHBOARD` e `K6_WEB_DASHBOARD_EXPORT`.

**Modelo fechado**

``` bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=reports/closed-model.html k6 run tests/closed-model.js
```

**Modelo aberto**

``` bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=reports/open-model.html k6 run tests/open-model.js
```

Após a execução, os arquivos HTML são salvos na pasta `reports/`. 
Para visualizar os resultados, basta abrir o arquivo correspondente no navegador.

Os dashboards apresentam gráficos e métricas como:

-   Quantidade de requisições e taxa de transferência.
-   Duração das requisições HTTP.
-   Quantidade de usuários virtuais (VUs).
-   Duração das iterações.
-   Dados enviados e recebidos.
-   Indicadores de desempenho durante a execução.

Os arquivos `closed-model.html` e `open-model.html` também podem ser
enviados junto ao repositório como evidência das execuções dos dois
modelos de carga.

## 8. Análise dos resultados

Foram realizadas execuções dos modelos de carga fechado e aberto, contemplando os endpoints de cadastro, login, consulta de produtos e adição de produtos ao carrinho.

### Modelo fechado

- 165 iterações concluídas.
- Máximo de 5 usuários virtuais (VUs).
- 660 requisições HTTP.
- 1.155 checks executados, com 100% de aprovação.
- Taxa de falhas HTTP de 0%.
- Todos os endpoints apresentaram tempo médio inferior a 400 ms.

### Modelo aberto

- 64 iterações concluídas.
- Máximo de 10 usuários virtuais (VUs) configurados.
- 256 requisições HTTP.
- 448 checks executados, com 100% de aprovação.
- Taxa de falhas HTTP de 0%.
- Nenhuma iteração descartada (`dropped_iterations` = 0).
- Todos os endpoints apresentaram tempo médio inferior a 400 ms.

### Comparativo dos tempos médios

| Endpoint | Modelo fechado | Modelo aberto |
|:---|:---|:---|
| POST /register | 85,29 ms | 86,07 ms |
| POST /login | 66,36 ms | 82,23 ms |
| GET /products | 72,18 ms | 61,40 ms |
| POST /cart/itens | 2,93 ms | 5,04 ms |

### Conclusão

As duas execuções apresentaram resultados satisfatórios, com 100% dos checks aprovados, ausência de falhas HTTP e atendimento a todos os thresholds configurados.

Os tempos médios de resposta dos quatro endpoints permaneceram abaixo de 400 ms nos dois modelos de carga.

Com base nos resultados obtidos, não foram identificados endpoints que ultrapassassem os critérios de desempenho ou taxa de falhas estabelecidos para o bônus da atividade.

------------------------------------------------------------------------

## 9. Testes bônus

Foram identificados dois endpoints com perfis de degradação no código-fonte da API:

- `GET /search/products`: perfil de lentidão abrupta.
- `POST /orders`: perfil de erros abruptos.

Os testes foram implementados separadamente, utilizando o modelo aberto (`ramping-arrival-rate`).

### 9.1. Resultados

**GET /search/products — Lentidão**

- Requisições realizadas: 2.525.
- Taxa média: 42,08 req/s.
- Duração média: **1.500 ms** (SLO: 400 ms).
- Mediana: 2.000 ms.
- Taxa de falhas: 0%.
- Iterações descartadas: 9.

**POST /orders — Falhas**

- Requisições ao endpoint: 174.
- Pedidos com falha: 127.
- Taxa de falhas: **72,98%** (SLO: 1%).
- Duração média: 61,53 ms.
- Iterações descartadas: 0.

Os resultados demonstram que os dois endpoints ultrapassaram os SLOs estabelecidos. No teste de busca, foram registradas 9 iterações descartadas, indicando que a carga configurada não foi integralmente sustentada.

### 9.2. Geração dos Web Dashboards

**GET /search/products:**

```bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=reports/bonus-search-products.html k6 run tests/bonus-search-products.js
```

**POST /orders:**

```bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=reports/bonus-orders.html k6 run tests/bonus-orders.js
```

Os relatórios HTML são gerados na pasta `reports/`.