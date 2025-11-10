const { PrismaClient } = require('./src/generated/prisma');

const prisma = new PrismaClient();

async function main() {
  const TARGET_EMAIL = 'testuser@example.com';
  const DEFAULT_NAME = 'Facundo Isoler';
  const NEW_EMAIL = 'facundo.isoler@francoautomotores.com';
  const DEFAULT_COMMISSION = 250000;

  console.log('🔎 Buscando usuario de prueba...');

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: TARGET_EMAIL },
        { email: NEW_EMAIL },
        { name_or_social_reason: 'Test User' },
      ],
    },
  });

  if (!user) {
    console.log('ℹ️  No se encontró un usuario con email testuser@example.com o nombre "Test User".');
    return;
  }

  console.log(`✅ Usuario encontrado: ${user.name_or_social_reason} (${user.email})`);

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      name_or_social_reason: DEFAULT_NAME,
      email: NEW_EMAIL,
      commissionAmount: DEFAULT_COMMISSION,
      role: 'admin',
    },
  });

  console.log('🎉 Usuario actualizado:');
  console.log(`   Nombre: ${updatedUser.name_or_social_reason}`);
  console.log(`   Email: ${updatedUser.email}`);
  console.log(`   Comisión fija: $${DEFAULT_COMMISSION.toLocaleString('es-AR')}`);
}

main()
  .catch((error) => {
    console.error('❌ Error al actualizar el usuario:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

