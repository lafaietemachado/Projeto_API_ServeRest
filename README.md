# 🔌 Projeto API ServeRest: testes automatizados de API REST

[![Testes de API](https://github.com/lafaietemachado/Projeto_API_ServeRest/actions/workflows/testes-api.yml/badge.svg)](https://github.com/lafaietemachado/Projeto_API_ServeRest/actions/workflows/testes-api.yml)
[![Relatório](https://img.shields.io/badge/relat%C3%B3rio-ver%20online-2EAD33?logo=playwright&logoColor=white)](https://lafaietemachado.github.io/Projeto_API_ServeRest/)

Projeto de portfólio com **28 testes automatizados de API** sobre a [ServeRest](https://github.com/ServeRest/ServeRest), uma API REST de e-commerce (usuários, login, produtos e carrinho) feita para estudo de testes.

**Autor:** Lafaiete Rodrigues Machado, QA Engineer · [LinkedIn](https://www.linkedin.com/in/lafaietemachado)

> 📊 **Relatório da última execução:** https://lafaietemachado.github.io/Projeto_API_ServeRest/

---

## 🎯 O que este projeto mostra

| Competência | Onde aparece |
|---|---|
| Testes funcionais de API (CRUD, regras de negócio, autorização) | `tests/` |
| **Testes de contrato**: valida o formato de cada resposta | `support/schemas.ts` (Zod) |
| Fluxo de ponta a ponta: cadastro → login → produto → carrinho → compra | `tests/carrinhos.spec.ts` |
| Massa de dados dinâmica, sem dependência entre testes | `support/dados.ts` (Faker) + `fixtures/api.ts` |
| Camada de serviço (separa o "o quê" do "como") | `support/api/ServeRestApi.ts` |
| CI/CD com relatório publicado | `.github/workflows/testes-api.yml` |

## 🧰 Tecnologias

- **Playwright Test** (`request` para API) + **TypeScript**
- **Zod** para os contratos das respostas
- **Faker** para gerar dados realistas em português
- **GitHub Actions**: roda a cada push, em pull requests e nos dias úteis
- **GitHub Pages**: publica o relatório HTML da última execução

## ✅ Cenários automatizados (28)

**Usuários (9)**
- Cadastrar um usuário com dados válidos e consultar pelo id
- Não permitir dois usuários com o mesmo e-mail
- Exigir os campos obrigatórios no cadastro
- Recusar e-mail em formato inválido
- Filtrar a lista de usuários pelo e-mail
- Informar quando o usuário consultado não existe
- Validar o formato do id na consulta
- Alterar os dados de um usuário existente
- Excluir um usuário e confirmar que ele não existe mais

**Login (4)**
- Login com dados corretos devolve o token (Bearer)
- Recusar senha errada
- Recusar e-mail não cadastrado
- Exigir e-mail e senha preenchidos

**Produtos (9)**
- Administrador cadastra, altera e exclui produto
- Usuário comum não pode cadastrar produto (403)
- Sem token ou com token inválido não cadastra (401)
- Não permitir produtos com o mesmo nome
- Validar os limites de preço e quantidade (valor-limite)
- Filtrar a lista de produtos pelo nome

**Carrinho e compra (6)**
- Compra de ponta a ponta: carrinho, total calculado, baixa de estoque e conclusão
- Cancelar a compra devolve os itens ao estoque
- Não permitir mais de um carrinho por cliente
- Não permitir comprar mais do que existe em estoque
- Não excluir produto que está no carrinho de alguém
- Não excluir usuário com carrinho em aberto

## 📁 Estrutura

```
├── .github/workflows/testes-api.yml   # Pipeline: tipagem → testes → relatório no Pages
├── fixtures/api.ts                    # Fixtures: cliente da API, admin logado, cliente logado, produto pronto
├── support/
│   ├── api/ServeRestApi.ts            # Camada de serviço (rotas da API)
│   ├── dados.ts                       # Geração de massa (Faker)
│   ├── mensagens.ts                   # Mensagens de negócio esperadas
│   └── schemas.ts                     # Contratos das respostas (Zod)
├── tests/
│   ├── usuarios.spec.ts
│   ├── login.spec.ts
│   ├── produtos.spec.ts
│   └── carrinhos.spec.ts
└── playwright.config.ts               # Sobe a ServeRest local automaticamente
```

## ▶️ Como executar

Pré-requisito: **Node.js 18 ou superior**. Não precisa instalar navegador nem banco: o Playwright sobe a ServeRest local sozinho.

```bash
git clone https://github.com/lafaietemachado/Projeto_API_ServeRest.git
cd Projeto_API_ServeRest
npm install

npm test               # todos os testes (ServeRest local)
npm run test:produtos  # só um módulo
npm run test:online    # contra a ServeRest pública (https://serverest.dev)
npm run report         # abre o relatório HTML
```

## 💡 Decisões de projeto

- **API local no CI**: os testes sobem a própria instância da ServeRest. A execução fica rápida (cerca de 3 segundos), isolada e sem depender de um ambiente público que pode estar fora do ar ou com limite de uso.
- **Cada teste cria seus dados** por meio de fixtures (`admin`, `cliente`, `produto`). Por isso os testes rodam em paralelo e em qualquer ordem.
- **Contrato estrito**: os schemas usam `.strict()`, então um campo novo ou removido na resposta também é detectado.
- **Nomes de teste em português**, escritos como cenários de negócio, para qualquer pessoa do time entender o relatório.
