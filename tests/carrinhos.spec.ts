import { test, expect } from '../fixtures/api';
import { MSG } from '../support/mensagens';
import { cadastroSchema, carrinhoSchema } from '../support/schemas';

test.describe('Carrinho e compra (fluxo de ponta a ponta)', () => {
  test('Comprar um produto: estoque baixa e a compra é concluída', async ({ api, cliente, produto }) => {
    let idCarrinho = '';

    await test.step('Cliente cria o carrinho com 3 unidades', async () => {
      const resposta = await api.criarCarrinho([{ idProduto: produto._id, quantidade: 3 }], cliente.token);
      expect(resposta.status()).toBe(201);
      idCarrinho = cadastroSchema.parse(await resposta.json())._id;
    });

    await test.step('O carrinho calcula o total corretamente', async () => {
      const carrinho = carrinhoSchema.parse(await (await api.buscarCarrinho(idCarrinho)).json());
      expect(carrinho.quantidadeTotal).toBe(3);
      expect(carrinho.precoTotal).toBe(produto.preco * 3);
      expect(carrinho.idUsuario).toBe(cliente.id);
    });

    await test.step('O estoque do produto baixa de 10 para 7', async () => {
      const consulta = await api.buscarProduto(produto._id);
      expect((await consulta.json()).quantidade).toBe(produto.quantidade - 3);
    });

    await test.step('Cliente conclui a compra', async () => {
      const resposta = await api.concluirCompra(cliente.token);
      expect(resposta.status()).toBe(200);
      expect((await resposta.json()).message).toBe(MSG.exclusaoOk);
    });
  });

  test('Cancelar a compra devolve os itens ao estoque', async ({ api, cliente, produto }) => {
    await api.criarCarrinho([{ idProduto: produto._id, quantidade: 4 }], cliente.token);

    const resposta = await api.cancelarCompra(cliente.token);

    expect(resposta.status()).toBe(200);
    expect((await resposta.json()).message).toContain(MSG.estoqueReabastecido);

    await test.step('O estoque volta ao valor original', async () => {
      const consulta = await api.buscarProduto(produto._id);
      expect((await consulta.json()).quantidade).toBe(produto.quantidade);
    });
  });

  test('Não permitir mais de um carrinho por cliente', async ({ api, cliente, produto }) => {
    await api.criarCarrinho([{ idProduto: produto._id, quantidade: 1 }], cliente.token);

    const segundo = await api.criarCarrinho([{ idProduto: produto._id, quantidade: 1 }], cliente.token);

    expect(segundo.status()).toBe(400);
    expect((await segundo.json()).message).toBe(MSG.maisDeUmCarrinho);
  });

  test('Não permitir comprar mais do que existe em estoque', async ({ api, cliente, produto }) => {
    const resposta = await api.criarCarrinho(
      [{ idProduto: produto._id, quantidade: produto.quantidade + 1 }],
      cliente.token,
    );

    expect(resposta.status()).toBe(400);
    expect((await resposta.json()).message).toBe(MSG.estoqueInsuficiente);
  });

  test('Não excluir produto que está no carrinho de alguém', async ({ api, admin, cliente, produto }) => {
    await api.criarCarrinho([{ idProduto: produto._id, quantidade: 1 }], cliente.token);

    const resposta = await api.excluirProduto(produto._id, admin.token);

    expect(resposta.status()).toBe(400);
    expect((await resposta.json()).message).toBe(MSG.produtoEmCarrinho);
  });

  test('Não excluir usuário que tem carrinho em aberto', async ({ api, cliente, produto }) => {
    await api.criarCarrinho([{ idProduto: produto._id, quantidade: 1 }], cliente.token);

    const resposta = await api.excluirUsuario(cliente.id);

    expect(resposta.status()).toBe(400);
    expect((await resposta.json()).message).toBe(MSG.usuarioComCarrinho);
  });
});
