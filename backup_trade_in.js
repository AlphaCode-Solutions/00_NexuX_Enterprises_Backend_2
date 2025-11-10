const { PrismaClient } = require('./src/generated/prisma');
const fs = require('fs');
const prisma = new PrismaClient();

async function backupTradeInData() {
  console.log('💾 Respaldando datos de permutas...');
  
  try {
    // Obtener todas las ventas con datos de permuta usando el ORM
    const sales = await prisma.sale.findMany({
      where: {
        OR: [
          { tradeInVehicle: { not: null } },
          { tradeInPlate: { not: null } }
        ]
      },
      select: {
        id: true,
        tradeInVehicle: true,
        tradeInPlate: true
      }
    });
    
    console.log(`📊 Encontradas ${sales.length} ventas con permutas`);
    
    // Guardar en archivo JSON
    const backup = {
      timestamp: new Date().toISOString(),
      count: sales.length,
      data: sales.map(sale => ({
        id: sale.id,
        tradeInVehicle: sale.tradeInVehicle || '',
        tradeInPlate: sale.tradeInPlate || '',
        tradeInDescription: [sale.tradeInVehicle, sale.tradeInPlate].filter(Boolean).join(' - Patente: ')
      }))
    };
    
    fs.writeFileSync('trade_in_backup.json', JSON.stringify(backup, null, 2));
    console.log('✅ Backup guardado en trade_in_backup.json');
    
    backup.data.forEach(sale => {
      console.log(`  - Venta ${sale.id}: "${sale.tradeInDescription}"`);
    });
    
  } catch (error) {
    console.error('❌ Error en el backup:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

backupTradeInData()
  .then(() => {
    console.log('\n✅ Ahora puedes ejecutar: npx prisma db push --accept-data-loss');
    console.log('✅ Luego ejecuta: node restore_trade_in.js');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Error fatal:', error);
    process.exit(1);
  });



