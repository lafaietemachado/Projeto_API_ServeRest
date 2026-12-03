import { test, expect } from '../fixtures/api';
import { novoUsuario } from '../support/dados';
import { MSG } from '../support/mensagens';
import { loginSchema, mensagemSchema } from '../support/schemas';

test.describe('Login', () => {
  test('Fazer login com e-mail e senha corretos e receber o token', async ({ api }) => {
    const usuario = novoUsuario();
    await api.cadastrarUsuario(usuario);

    const resposta = await api.login(usuario.email, usuario.password);

    expect(resposta.status()).toBe(200);
    const corpo = loginSchema.parse(await resposta.json());
    expect(corpo.message).toBe(MSG.loginOk);
  });

  test('Recusar login com senha errada', async ({ api, cliente }) => {
    const resposta = await api.login(cliente.usuario.email, 'senha-errada');

    expect(resposta.status()).toBe(401);
    expect(mensagemSchema.parse(await resposta.json()).message).toBe(MSG.loginInvalido);
  });

  test('Recusar login de e-mail não cadastrado', async ({ api }) => {
    const resposta = await api.login('nao.existe@teste.com.br', 'qualquer');

    expect(resposta.status()).toBe(401);
    expect((await resposta.json()).message).toBe(MSG.loginInvalido);
  });

  test('Exigir e-mail e senha preenchidos', async ({ api }) => {
    const resposta = await api.login('', '');

    expect(resposta.status()).toBe(400);
    expect(await resposta.json()).toEqual({
      email: 'email não pode ficar em branco',
      password: 'password não pode ficar em branco',
    });
  });
});
