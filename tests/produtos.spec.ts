import { test, expect } from '../fixtures/api';
import { novoProduto } from '../support/dados';
import { MSG } from '../support/mensagens';
import { cadastroSchema, listaProdutosSchema, mensagemSchema, produtoSchema } from '../support/schemas';

test.describe('Produtos', () => {
  test('Administrador cadastra um produto', async ({ api, admin }) => {
    const produto = novoProduto();

    const resposta = await api.cadastrarProduto(produto, admin.token);

    expect(resposta.status()).toBe(201);
    const corpo = cadastroSchema.parse(await resposta.json());

    await test.step('O produto aparece na consulta por id', async () => {
      const consulta = await api.buscarProduto(corpo._id);
      expect(produtoSchema.parse(await consulta.json())).toMatchObject(produto);
    });
  });

  test('Usuário comum não pode cadastrar produto', async ({ api, cliente }) => {
    const resposta = await api.cadastrarProduto(novoProduto(), cliente.token);

    expect(resposta.status()).toBe(403);
    expect(mensagemSchema.parse(await resposta.json()).message).toBe(MSG.somenteAdmin);
  });

  test('Não cadastrar produto sem token de acesso', async ({ api }) => {
    const resposta = await api.cadastrarProduto(novoProduto());

    expect(resposta.status()).toBe(401);
    expect((await resposta.json()).message).toBe(MSG.tokenInvalido);
  });

  test('Não cadastrar produto com token inválido', async ({ api }) => {
    const resposta = await api.cadastrarProduto(novoProduto(), 'Bearer token.invalido.123');

    expect(resposta.status()).toBe(401);
    expect((await resposta.json()).message).toBe(MSG.tokenInvalido);
  });

  test('Não permitir dois produtos com o mesmo nome', async ({ api, admin, produto }) => {
    const repetido = { ...novoProduto(), nome: produto.nome };

    const resposta = await api.cadastrarProduto(repetido, admin.token);

    expect(resposta.status()).toBe(400);
    expect((await resposta.json()).message).toBe(MSG.produtoDuplicado);
  });

  test('Validar os limites de preço e quantidade', async ({ api, admin }) => {
    const resposta = await api.cadastrarProduto(
      { ...novoProduto(), preco: 0, quantidade: -1 },
      admin.token,
    );

    expect(resposta.status()).toBe(400);
    expect(await resposta.json()).toEqual({
      preco: 'preco deve ser um número positivo',
      quantidade: 'quantidade deve ser maior ou igual a 0',
    });
  });

  test('Filtrar a lista de produtos pelo nome', async ({ api, produto }) => {
    const resposta = await api.listarProdutos({ nome: produto.nome });

    expect(resposta.status()).toBe(200);
    const lista = listaProdutosSchema.parse(await resposta.json());
    expect(lista.quantidade).toBe(1);
    expect(lista.produtos[0]._id).toBe(produto._id);
  });

  test('Administrador altera um produto', async ({ api, admin, produto }) => {
    const alterado = { ...novoProduto(), nome: `${produto.nome} (edição)` };

    const resposta = await api.editarProduto(produto._id, alterado, admin.token);

    expect(resposta.status()).toBe(200);
    expect((await resposta.json()).message).toBe(MSG.alteracaoOk);
  });

  test('Administrador exclui um produto', async ({ api, admin, produto }) => {
    const resposta = await api.excluirProduto(produto._id, admin.token);

    expect(resposta.status()).toBe(200);
    expect((await resposta.json()).message).toBe(MSG.exclusaoOk);

    await test.step('O produto não é mais encontrado', async () => {
      const consulta = await api.buscarProduto(produto._id);
      expect(consulta.status()).toBe(400);
      expect((await consulta.json()).message).toBe(MSG.produtoNaoEncontrado);
    });
  });
});
