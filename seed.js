const { PrismaClient } = require('./src/generated/prisma');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  // Crear una entidad (empresa)
  const entity = await prisma.entity.create({
    data: {
      name: 'Franco Automotores',
      type: 'Own Funds',
      country: 'Argentina',
      phoneNum: '+54 261 123 4567',
      email: 'info@francoautomotores.com',
      address: 'Av. San Martín 123, Godoy Cruz, Mendoza'
    }
  });

  console.log('✅ Entidad creada:', entity.name);

  // Crear un usuario administrador
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const adminUser = await prisma.user.create({
    data: {
      name_or_social_reason: 'Administrador',
      email: 'admin@francoautomotores.com',
      password: hashedPassword,
      country: 'Argentina',
      entityId: entity.id
    }
  });

  console.log('✅ Usuario administrador creado:', adminUser.email);

  // Crear algunas categorías
  const categories = [
    { name: 'Ventas' },
    { name: 'Gastos' },
    { name: 'Ingresos' },
    { name: 'Mantenimiento' }
  ];

  for (const categoryData of categories) {
    const category = await prisma.category.create({
      data: categoryData
    });
    console.log('✅ Categoría creada:', category.name);
  }

  // Crear algunas subcategorías
  const subcategories = [
    { name: 'Vehículos Nuevos', categoryId: (await prisma.category.findFirst({ where: { name: 'Ventas' } })).id },
    { name: 'Vehículos Usados', categoryId: (await prisma.category.findFirst({ where: { name: 'Ventas' } })).id },
    { name: 'Combustible', categoryId: (await prisma.category.findFirst({ where: { name: 'Gastos' } })).id },
    { name: 'Alquiler', categoryId: (await prisma.category.findFirst({ where: { name: 'Gastos' } })).id }
  ];

  for (const subcategoryData of subcategories) {
    const subcategory = await prisma.subcategory.create({
      data: subcategoryData
    });
    console.log('✅ Subcategoría creada:', subcategory.name);
  }

  console.log('🎉 Seed completado exitosamente!');
  console.log('');
  console.log('📋 Credenciales de acceso:');
  console.log('Email: admin@francoautomotores.com');
  console.log('Contraseña: admin123');
}

main()
  .catch((e) => {
    console.error('❌ Error durante el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


