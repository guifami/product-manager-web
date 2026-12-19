# Gerenciador de produtos

Cadastro de produtos em uma tela só, com filtro, ordenação, páginas e edição em janela.

**[Abrir o site](https://guifami.github.io/product-manager-web/)**

![Tabela de produtos com preço, categoria e botões de editar e excluir, no computador e no celular](docs/screen.jpg)

- Cria, edita e exclui produtos, com confirmação antes de excluir.
- Filtra por qualquer coluna, ordena e divide em páginas.
- Valida o formulário antes de salvar e avisa quando algo falha.

## Arquitetura

```mermaid
flowchart LR
    Tela[App e features] --> Porta[["ports/ProductRepository"]]
    Porta -.no site publicado.-> Navegador[BrowserProductRepository]
    Porta -.no Docker.-> Http[HttpProductRepository]
    Navegador --> Local[(localStorage)]
    Http -->|/api| Nginx[nginx] --> Servidor[json-server] --> Banco[(db.json)]
```

A tela não sabe onde os produtos ficam. No site publicado eles ficam no navegador de quem visita, e no Docker a mesma tela fala com uma API REST.

| Pasta | Conteúdo |
|---|---|
| `domain` | O produto, suas categorias e condições |
| `ports` | `ProductRepository`, o contrato de leitura e gravação |
| `infrastructure` | Implementações com o navegador e com HTTP |
| `state` | Lista de produtos e avisos, em signals |
| `features` | Tabela, formulário e confirmação |

## Tecnologias

| Tecnologia | Uso |
|---|---|
| Angular 21 | Componentes standalone, signals e detecção de mudanças sem Zone.js |
| Angular Material | Tabela, janelas, calendário e formulários |
| json-server | API REST com os dados de `db.json` |
| Vitest | Testes de unidade e de tela |
| Docker e nginx | Build e entrega da página |
| GitHub Actions | Testes, build e publicação |

## Rodar

Com Docker:

```bash
docker compose up --build
```

Abra http://localhost:8080.

Sem Docker, com Node 24:

```bash
npm ci
npm start
```

Abra http://localhost:4200.

Assim os produtos ficam no navegador. Para usar a API também no desenvolvimento, rode cada comando em um terminal:

```bash
npm run api
```

```bash
npm run start:api
```

## Testes

```bash
npm run test:ci
```

O comando falha se a cobertura ficar abaixo de 100% em instruções, ramos, funções ou linhas.

