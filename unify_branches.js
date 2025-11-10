const { PrismaClient } = require('./src/generated/prisma');

const prisma = new PrismaClient();

// Sucursales correctas
const CORRECT_BRANCHES = {
  'Bandera de los Andes': 'Bandera de los Andes',
  'Godoy Cruz': 'Godoy Cruz',
  'Guille': 'Guille'
};

// Mapeo de sucursales antiguas a nuevas
const BRANCH_MAPPING = {
  // Variaciones de "Bandera de los Andes"
  'BANDERA DE LOS ANDES': 'Bandera de los Andes',
  'BANDERA DE LOS ANDES': 'Bandera de los Andes',
  'BANDERA DE LOS ANDES': 'Bandera de los Andes',
  'BANDERA DE LOS ANDES': 'Bandera de los Andes',
  'Bandera de los andes': 'Bandera de los Andes',
  'bandera de los andes': 'Bandera de los Andes',
  'Bandera': 'Bandera de los Andes',
  'BANDERA': 'Bandera de los Andes',
  
  // Variaciones de "Godoy Cruz"
  'GODOY CRUZ': 'Godoy Cruz',
  'Godoy cruz': 'Godoy Cruz',
  'goday cruz': 'Godoy Cruz',
  'GODOY': 'Godoy Cruz',
  'Godoy': 'Godoy Cruz',
  
  // Variaciones de "Guille"
  'GUILLE': 'Guille',
  'guille': 'Guille',
  'Guillermo': 'Guille',
  'GUILLERMO': 'Guille',
};

async function main() {
  console.log('🔄 Iniciando unificación de sucursales...');
  console.log('📋 Sucursales correctas:');
  Object.values(CORRECT_BRANCHES).forEach(branch => {
    console.log(`   - ${branch}`);
  });
  console.log('');

  try {
    // 1. Unificar sucursales en Vehicle
    console.log('🚗 Unificando sucursales en Vehículos...');
    const vehicles = await prisma.vehicle.findMany({
      where: {
        branch: { not: null },
        deletedAt: null
      },
      select: {
        id: true,
        branch: true
      }
    });

    let vehiclesUpdated = 0;
    for (const vehicle of vehicles) {
      if (vehicle.branch && BRANCH_MAPPING[vehicle.branch]) {
        const newBranch = BRANCH_MAPPING[vehicle.branch];
        await prisma.vehicle.update({
          where: { id: vehicle.id },
          data: { branch: newBranch }
        });
        vehiclesUpdated++;
        console.log(`   ✓ ${vehicle.branch} → ${newBranch} (Vehículo ${vehicle.id.substring(0, 8)}...)`);
      } else if (vehicle.branch && !CORRECT_BRANCHES[vehicle.branch]) {
        console.log(`   ⚠️  Sucursal desconocida en vehículo: "${vehicle.branch}" (ID: ${vehicle.id.substring(0, 8)}...)`);
      }
    }
    console.log(`✅ Vehículos actualizados: ${vehiclesUpdated}`);

    // 2. Unificar sucursales en User
    console.log('');
    console.log('👤 Unificando sucursales en Usuarios...');
    const users = await prisma.user.findMany({
      where: {
        branch: { not: null },
        deletedAt: null
      },
      select: {
        id: true,
        branch: true,
        name_or_social_reason: true
      }
    });

    let usersUpdated = 0;
    for (const user of users) {
      if (user.branch && BRANCH_MAPPING[user.branch]) {
        const newBranch = BRANCH_MAPPING[user.branch];
        await prisma.user.update({
          where: { id: user.id },
          data: { branch: newBranch }
        });
        usersUpdated++;
        console.log(`   ✓ ${user.branch} → ${newBranch} (Usuario: ${user.name_or_social_reason})`);
      } else if (user.branch && !CORRECT_BRANCHES[user.branch]) {
        console.log(`   ⚠️  Sucursal desconocida en usuario: "${user.branch}" (Usuario: ${user.name_or_social_reason})`);
      }
    }
    console.log(`✅ Usuarios actualizados: ${usersUpdated}`);

    // 3. Unificar sucursales en Expense
    console.log('');
    console.log('💰 Unificando sucursales en Gastos...');
    const expenses = await prisma.expense.findMany({
      where: {
        branch: { not: null },
        deletedAt: null
      },
      select: {
        id: true,
        branch: true,
        description: true
      }
    });

    let expensesUpdated = 0;
    for (const expense of expenses) {
      if (expense.branch && BRANCH_MAPPING[expense.branch]) {
        const newBranch = BRANCH_MAPPING[expense.branch];
        await prisma.expense.update({
          where: { id: expense.id },
          data: { branch: newBranch }
        });
        expensesUpdated++;
        console.log(`   ✓ ${expense.branch} → ${newBranch} (Gasto: ${expense.description.substring(0, 30)}...)`);
      } else if (expense.branch && !CORRECT_BRANCHES[expense.branch]) {
        console.log(`   ⚠️  Sucursal desconocida en gasto: "${expense.branch}" (ID: ${expense.id.substring(0, 8)}...)`);
      }
    }
    console.log(`✅ Gastos actualizados: ${expensesUpdated}`);

    // Resumen final
    console.log('');
    console.log('🎉 Unificación completada exitosamente!');
    console.log('📊 Resumen:');
    console.log(`   - Vehículos actualizados: ${vehiclesUpdated}`);
    console.log(`   - Usuarios actualizados: ${usersUpdated}`);
    console.log(`   - Gastos actualizados: ${expensesUpdated}`);
    console.log('');
    console.log('✅ Todas las sucursales han sido unificadas a:');
    Object.values(CORRECT_BRANCHES).forEach(branch => {
      console.log(`   - ${branch}`);
    });

  } catch (error) {
    console.error('❌ Error durante la unificación:', error);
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

