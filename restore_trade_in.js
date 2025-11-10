const { PrismaClient } = require('./src/generated/prisma');
const fs = require('fs');
const prisma = new PrismaClient();

async function restoreTradeInData() {
  console.log('♻️  Restaurando datos de permutas...');
  
  try {
    // Leer el backup
    const backup = JSON.parse(fs.readFileSync('trade_in_backup.json', 'utf8'));
    
    console.log(`📊 Restaurando ${backup.count} permutas desde backup del ${backup.timestamp}`);
    
    for (const sale of backup.data) {
      if (sale.tradeInDescription) {
        console.log(`  ✓ Restaurando venta ${sale.id}: "${sale.tradeInDescription}"`);
        
        await prisma.sale.update({
          where: { id: sale.id },
          data: {
            hasTradeIn: true,
            tradeInDescription: sale.tradeInDescription
          }
        });
      }
    }
    
    console.log('✅ Restauración completada exitosamente');
  } catch (error) {
    console.error('❌ Error en la restauración:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

restoreTradeInData()
  .then(() => {
    console.log('🎉 Script finalizado - Los datos de permutas han sido migrados');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Error fatal:', error);
    process.exit(1);
  });



