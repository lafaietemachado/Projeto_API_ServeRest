import { z } from 'zod';

/**
 * Contratos das respostas da API (testes de contrato).
 * Se a API mudar o formato (campo removido, tipo diferente), o teste quebra e avisa.
 */

export const mensagemSchema = z.object({ message: z.string() }).strict();

export const cadastroSchema = z
  .object({ message: z.string(), _id: z.string().min(1) })
  .strict();

export const usuarioSchema = z
  .object({
    nome: z.string(),
    email: z.string().email(),
    password: z.string(),
    administrador: z.enum(['true', 'false']),
    _id: z.string(),
  })
  .strict();

export const listaUsuariosSchema = z
  .object({ quantidade: z.number().int().nonnegative(), usuarios: z.array(usuarioSchema) })
  .strict();

export const loginSchema = z
  .object({ message: z.string(), authorization: z.string().startsWith('Bearer ') })
  .strict();

export const produtoSchema = z
  .object({
    nome: z.string(),
    preco: z.number(),
    descricao: z.string(),
    quantidade: z.number().int(),
    _id: z.string(),
  })
  .passthrough();

export const listaProdutosSchema = z
  .object({ quantidade: z.number().int().nonnegative(), produtos: z.array(produtoSchema) })
  .strict();

export const carrinhoSchema = z
  .object({
    produtos: z.array(
      z.object({
        idProduto: z.string(),
        quantidade: z.number().int().positive(),
        precoUnitario: z.number(),
      }),
    ),
    precoTotal: z.number(),
    quantidadeTotal: z.number().int(),
    idUsuario: z.string(),
    _id: z.string(),
  })
  .strict();
