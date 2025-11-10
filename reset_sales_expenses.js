const { PrismaClient } = require('./src/generated/prisma');

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Iniciando reseteo de ventas y gastos...');
  console.log('⚠️  ADVERTENCIA: Esto eliminará TODAS las ventas y gastos, pero mantendrá el stock.');

  try {
    // Eliminar todas las comisiones (relacionadas con ventas)
    const deletedCommissions = await prisma.commission.deleteMany({});
    console.log(`✅ Eliminadas ${deletedCommissions.count} comisiones`);

    // Eliminar todas las ventas
    const deletedSales = await prisma.sale.deleteMany({});
    console.log(`✅ Eliminadas ${deletedSales.count} ventas`);

    // Eliminar todos los gastos
    const deletedExpenses = await prisma.expense.deleteMany({});
    console.log(`✅ Eliminados ${deletedExpenses.count} gastos`);

    // Verificar que el stock se mantiene
    const vehicleCount = await prisma.vehicle.count({
      where: { deletedAt: null }
    });
    console.log(`✅ Stock mantenido: ${vehicleCount} vehículos`);

    console.log('');
    console.log('🎉 Reseteo completado exitosamente!');
    console.log('📊 Resumen:');
    console.log(`   - Ventas eliminadas: ${deletedSales.count}`);
    console.log(`   - Gastos eliminados: ${deletedExpenses.count}`);
    console.log(`   - Comisiones eliminadas: ${deletedCommissions.count}`);
    console.log(`   - Vehículos en stock: ${vehicleCount}`);
  } catch (error) {
    console.error('❌ Error durante el reseteo:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error('❌ Error fatal:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

