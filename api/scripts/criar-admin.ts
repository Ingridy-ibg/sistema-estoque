import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

/**
 * Cria (ou promove a admin) um usuário. Não recebe a senha por argumento
 * de linha de comando de propósito — argumentos ficam no histórico do shell
 * e em `ps`. Use variáveis de ambiente, passadas só na chamada:
 *
 *   ADMIN_EMAIL="devanir@estoque.com" ADMIN_SENHA="sua-senha-aqui" npm run seed:admin
 *
 * Para apontar para outro banco (produção, por exemplo), sobrescreva a
 * DATABASE_URL na mesma linha.
 *
 * ADMIN_OCULTO="true" marca a conta como de manutenção: ela entra no sistema
 * normalmente, mas não aparece em nenhuma listagem de usuários — nem para
 * outros admins. Este script é a única forma de criar uma conta assim; a API
 * não expõe a flag. O nome dela continua aparecendo no histórico de
 * movimentações que ela registrar, de propósito: o histórico é registro de
 * estoque e não deve mentir sobre quem mexeu.
 */
async function main() {
  const email = process.env.ADMIN_EMAIL;
  const senha = process.env.ADMIN_SENHA;
  const nome = process.env.ADMIN_NOME ?? 'Admin';
  const oculto = process.env.ADMIN_OCULTO === 'true';

  if (!email || !senha) {
    console.error('Defina ADMIN_EMAIL e ADMIN_SENHA antes de rodar este script.');
    process.exit(1);
  }
  if (senha.length < 6) {
    console.error('ADMIN_SENHA precisa ter pelo menos 6 caracteres.');
    process.exit(1);
  }

  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL não definida.');
    process.exit(1);
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg(process.env.DATABASE_URL),
  });

  try {
    const senha_hash = await bcrypt.hash(senha, 10);

    const usuario = await prisma.usuarios.upsert({
      where: { email },
      update: { senha_hash, papel: 'admin', ativo: true, oculto },
      create: { nome, email, senha_hash, papel: 'admin', oculto },
      select: { id: true, nome: true, email: true, papel: true, oculto: true },
    });

    console.log('Admin pronto:', usuario);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
