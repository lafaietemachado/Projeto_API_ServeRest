import { test, expect } from '../fixtures/api';
import { novoUsuario } from '../support/dados';
import { MSG } from '../support/mensagens';
import { cadastroSchema, listaUsuariosSchema, mensagemSchema, usuarioSchema } from '../support/schemas';

test.describe('Usuários', () => {
  test('Cadastrar um usuário com dados válidos', async ({ api }) => {
    const usuario = novoUsuario();

    const resposta = await api.cadastrarUsuario(usuario);

    expect(resposta.status()).toBe(201);
    const corpo = cadastroSchema.parse(await resposta.json());
    expect(corpo.message).toBe(MSG.cadastroOk);

    await test.step('O usuário cadastrado pode ser consultado pelo id', async () => {
      const consulta = await api.buscarUsuario(corpo._id);
      expect(consulta.status()).toBe(200);
      const encontrado = usuarioSchema.parse(await consulta.json());
      expect(encontrado).toMatchObject(usuario);
    });
  });

  test('Não permitir cadastrar dois usuários com o mesmo e-mail', async ({ api, cliente }) => {
    const repetido = { ...novoUsuario(), email: cliente.usuario.email };

    const resposta = await api.cadastrarUsuario(repetido);

    expect(resposta.status()).toBe(400);
    expect(mensagemSchema.parse(await resposta.json()).message).toBe(MSG.emailEmUso);
  });

  test('Exigir os campos obrigatórios no cadastro', async ({ api }) => {
    const resposta = await api.cadastrarUsuario({});

    expect(resposta.status()).toBe(400);
    expect(await resposta.json()).toEqual({
      nome: 'nome é obrigatório',
      email: 'email é obrigatório',
      password: 'password é obrigatório',
      administrador: 'administrador é obrigatório',
    });
  });

  test('Recusar e-mail em formato inválido', async ({ api }) => {
    const resposta = await api.cadastrarUsuario({ ...novoUsuario(), email: 'email-sem-arroba' });

    expect(resposta.status()).toBe(400);
    expect(await resposta.json()).toEqual({ email: 'email deve ser um email válido' });
  });

  test('Filtrar a lista de usuários pelo e-mail', async ({ api, cliente }) => {
    const resposta = await api.listarUsuarios({ email: cliente.usuario.email });

    expect(resposta.status()).toBe(200);
    const lista = listaUsuariosSchema.parse(await resposta.json());
    expect(lista.quantidade).toBe(1);
    expect(lista.usuarios[0]._id).toBe(cliente.id);
  });

  test('Informar quando o usuário consultado não existe', async ({ api }) => {
    const resposta = await api.buscarUsuario('naoExiste0000001') // id no formato válido (16 caracteres), mas inexistente;

    expect(resposta.status()).toBe(400);
    expect(mensagemSchema.parse(await resposta.json()).message).toBe(MSG.usuarioNaoEncontrado);
  });

  test('Validar o formato do id na consulta', async ({ api }) => {
    const resposta = await api.buscarUsuario('123');

    expect(resposta.status()).toBe(400);
    expect(await resposta.json()).toEqual({ id: 'id deve ter exatamente 16 caracteres alfanuméricos' });
  });

  test('Alterar os dados de um usuário existente', async ({ api, cliente }) => {
    const novosDados = { ...novoUsuario(), email: cliente.usuario.email };

    const resposta = await api.editarUsuario(cliente.id, novosDados);

    expect(resposta.status()).toBe(200);
    expect((await resposta.json()).message).toBe(MSG.alteracaoOk);

    await test.step('A consulta mostra os dados novos', async () => {
      const consulta = await api.buscarUsuario(cliente.id);
      expect(await consulta.json()).toMatchObject({ nome: novosDados.nome });
    });
  });

  test('Excluir um usuário e confirmar que ele não existe mais', async ({ api, cliente }) => {
    const resposta = await api.excluirUsuario(cliente.id);

    expect(resposta.status()).toBe(200);
    expect((await resposta.json()).message).toBe(MSG.exclusaoOk);

    await test.step('Excluir de novo não remove nada', async () => {
      const repetida = await api.excluirUsuario(cliente.id);
      expect((await repetida.json()).message).toBe(MSG.nenhumExcluido);
    });
  });
});
