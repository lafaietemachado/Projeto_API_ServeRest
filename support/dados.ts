import { faker } from '@faker-js/faker/locale/pt_BR';

/** Massa de dados gerada a cada execução, para os testes não dependerem uns dos outros. */

export type NovoUsuario = {
  nome: string;
  email: string;
  password: string;
  administrador: 'true' | 'false';
};

export type NovoProduto = {
  nome: string;
  preco: number;
  descricao: string;
  quantidade: number;
};

export function novoUsuario(admin = false): NovoUsuario {
  return {
    nome: faker.person.fullName(),
    email: `qa.${faker.string.alphanumeric(10).toLowerCase()}@teste.com.br`,
    password: faker.internet.password({ length: 12 }),
    administrador: admin ? 'true' : 'false',
  };
}

export function novoProduto(quantidade = 10): NovoProduto {
  return {
    nome: `${faker.commerce.productName()} ${faker.string.alphanumeric(6)}`,
    preco: faker.number.int({ min: 10, max: 500 }),
    descricao: faker.commerce.productDescription(),
    quantidade,
  };
}
