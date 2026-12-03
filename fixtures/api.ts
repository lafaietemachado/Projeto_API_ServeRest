import { test as base, expect } from '@playwright/test';
import { ServeRestApi } from '../support/api/ServeRestApi';
import { NovoProduto, NovoUsuario, novoProduto, novoUsuario } from '../support/dados';

type Sessao = { usuario: NovoUsuario; id: string; token: string };

type Fixtures = {
  /** Cliente da API pronto para uso. */
  api: ServeRestApi;
  /** Usuário administrador cadastrado e logado (token já gerado). */
  admin: Sessao;
  /** Usuário comum cadastrado e logado. */
  cliente: Sessao;
  /** Produto já cadastrado por um administrador. */
  produto: NovoProduto & { _id: string };
};

async function criarSessao(api: ServeRestApi, admin: boolean): Promise<Sessao> {
  const usuario = novoUsuario(admin);
  const cadastro = await api.cadastrarUsuario(usuario);
  expect(cadastro.status(), 'pré-condição: cadastrar usuário').toBe(201);
  const { _id } = await cadastro.json();

  const login = await api.login(usuario.email, usuario.password);
  expect(login.status(), 'pré-condição: fazer login').toBe(200);
  const { authorization } = await login.json();

  return { usuario, id: _id, token: authorization };
}

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    await use(new ServeRestApi(request));
  },

  admin: async ({ api }, use) => {
    await use(await criarSessao(api, true));
  },

  cliente: async ({ api }, use) => {
    await use(await criarSessao(api, false));
  },

  produto: async ({ api, admin }, use) => {
    const dados = novoProduto();
    const resposta = await api.cadastrarProduto(dados, admin.token);
    expect(resposta.status(), 'pré-condição: cadastrar produto').toBe(201);
    const { _id } = await resposta.json();
    await use({ ...dados, _id });
  },
});

export { expect };
