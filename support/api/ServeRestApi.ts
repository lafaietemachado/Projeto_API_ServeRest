import { APIRequestContext, APIResponse } from '@playwright/test';
import { NovoProduto, NovoUsuario } from '../dados';

/**
 * Camada de serviço: concentra as chamadas HTTP de cada recurso da API.
 * Os testes falam "o que" querem (cadastrar usuário, fazer login...),
 * e esta classe sabe "como" (rota, método, cabeçalhos).
 */
export class ServeRestApi {
  constructor(private readonly request: APIRequestContext) {}

  private auth(token?: string): Record<string, string> {
    return token ? { Authorization: token } : {};
  }

  // ---------- Usuários ----------
  listarUsuarios(filtros?: Record<string, string>): Promise<APIResponse> {
    return this.request.get('/usuarios', { params: filtros });
  }

  cadastrarUsuario(usuario: Partial<NovoUsuario>): Promise<APIResponse> {
    return this.request.post('/usuarios', { data: usuario });
  }

  buscarUsuario(id: string): Promise<APIResponse> {
    return this.request.get(`/usuarios/${id}`);
  }

  editarUsuario(id: string, usuario: NovoUsuario): Promise<APIResponse> {
    return this.request.put(`/usuarios/${id}`, { data: usuario });
  }

  excluirUsuario(id: string): Promise<APIResponse> {
    return this.request.delete(`/usuarios/${id}`);
  }

  // ---------- Login ----------
  login(email: string, password: string): Promise<APIResponse> {
    return this.request.post('/login', { data: { email, password } });
  }

  // ---------- Produtos ----------
  listarProdutos(filtros?: Record<string, string>): Promise<APIResponse> {
    return this.request.get('/produtos', { params: filtros });
  }

  cadastrarProduto(produto: NovoProduto, token?: string): Promise<APIResponse> {
    return this.request.post('/produtos', { data: produto, headers: this.auth(token) });
  }

  buscarProduto(id: string): Promise<APIResponse> {
    return this.request.get(`/produtos/${id}`);
  }

  editarProduto(id: string, produto: NovoProduto, token?: string): Promise<APIResponse> {
    return this.request.put(`/produtos/${id}`, { data: produto, headers: this.auth(token) });
  }

  excluirProduto(id: string, token?: string): Promise<APIResponse> {
    return this.request.delete(`/produtos/${id}`, { headers: this.auth(token) });
  }

  // ---------- Carrinhos ----------
  criarCarrinho(
    itens: { idProduto: string; quantidade: number }[],
    token?: string,
  ): Promise<APIResponse> {
    return this.request.post('/carrinhos', { data: { produtos: itens }, headers: this.auth(token) });
  }

  buscarCarrinho(id: string): Promise<APIResponse> {
    return this.request.get(`/carrinhos/${id}`);
  }

  concluirCompra(token?: string): Promise<APIResponse> {
    return this.request.delete('/carrinhos/concluir-compra', { headers: this.auth(token) });
  }

  cancelarCompra(token?: string): Promise<APIResponse> {
    return this.request.delete('/carrinhos/cancelar-compra', { headers: this.auth(token) });
  }
}
