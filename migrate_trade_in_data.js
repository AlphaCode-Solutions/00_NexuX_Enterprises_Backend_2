const { PrismaClient } = require('./src/generated/prisma');
const prisma = new PrismaClient();

async function migrateTradeInData() {
  console.log('🔄 Migrando datos de permutas...');
  
  try {
    // Obtener todas las ventas con datos de permuta
    const salesWithTradeIn = await prisma.$queryRaw`
      SELECT id, tradeInVehicle, tradeInPlate 
      FROM Sale 
      WHERE tradeInVehicle IS NOT NULL OR tradeInPlate IS NOT NULL
    `;
    
    console.log(`📊 Encontradas ${salesWithTradeIn.length} ventas con permutas`);
    
    for (const sale of salesWithTradeIn) {
      const description = [];
      if (sale.tradeInVehicle) description.push(sale.tradeInVehicle);
      if (sale.tradeInPlate) description.push(`Patente: ${sale.tradeInPlate}`);
      
      const tradeInDescription = description.join(' - ');
      
      console.log(`  ✓ Migrando venta ${sale.id}: "${tradeInDescription}"`);
      
      // Actualizar con los nuevos campos
      await prisma.$executeRaw`
        UPDATE Sale 
        SET hasTradeIn = 1, 
            tradeInDescription = ${tradeInDescription}
        WHERE id = ${sale.id}
      `;
    }
    
    console.log('✅ Migración completada exitosamente');
  } catch (error) {
    console.error('❌ Error en la migración:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

migrateTradeInData()
  .then(() => {
    console.log('🎉 Script finalizado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Error fatal:', error);
    process.exit(1);
  });



