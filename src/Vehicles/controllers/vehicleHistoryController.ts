import { PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

export const getVehicleByPlate = async (licensePlate: string, entityId: string) => {
  try {
    const vehicles = await prisma.vehicle.findMany({
      where: {
        licensePlate: licensePlate,
        entityId,
        // NO filtrar por deletedAt para ver TODO el historial
      },
      include: {
        entity: true,
        createdBy: {
          select: {
            id: true,
            name_or_social_reason: true,
            email: true,
          },
        },
        sales: {
          include: {
            soldBy: {
              select: {
                name_or_social_reason: true,
              },
            },
          },
          orderBy: {
            saleDate: 'asc', // Ventas en orden cronológico
          },
        },
        tradeInSales: {
          include: {
            vehicle: {
              select: {
                brand: true,
                model: true,
                year: true,
                licensePlate: true,
              },
            },
            soldBy: {
              select: {
                name_or_social_reason: true,
              },
            },
          },
          orderBy: {
            saleDate: 'asc', // Ventas donde fue permuta en orden cronológico
          },
        },
        costs: {
          include: {
            registeredBy: {
              select: {
                name_or_social_reason: true,
              },
            },
          },
          orderBy: {
            costDate: 'asc',
          },
        },
        history: {
          include: {
            performedBy: {
              select: {
                name_or_social_reason: true,
              },
            },
          },
          orderBy: {
            eventDate: 'asc',
          },
        },
      },
      orderBy: {
        createdAt: 'asc', // Orden cronológico (más antiguo primero)
      },
    });

    if (vehicles.length === 0) {
      return {
        status: "error",
        message: "No se encontró ningún vehículo con esa patente",
      };
    }

    // Calcular datos económicos para cada vehículo
    const vehiclesWithEconomics = vehicles.map((vehicle) => {
      const totalCosts = vehicle.costs.reduce((sum, cost) => {
        return sum + parseFloat(cost.amount.toString());
      }, 0);

      // Un vehículo puede tener múltiples ventas (diferentes pases por la agencia)
      const allSales = vehicle.sales;
      const totalSalesPrice = allSales.reduce((sum, sale) => sum + parseFloat(sale.salePrice.toString()), 0);
      
      // Precio de compra del vehículo (costPrice)
      const purchasePrice = parseFloat(vehicle.costPrice?.toString() || '0');
      
      // Ganancia real: ventas - precio de compra - costos adicionales
      const profit = totalSalesPrice - purchasePrice - totalCosts;

      return {
        ...vehicle,
        economics: {
          purchasePrice, // Precio de compra del vehículo
          totalCosts, // Costos adicionales (reparaciones, etc.)
          salePrice: totalSalesPrice, // Precio total de ventas
          profit, // Ganancia real (ventas - compra - costos)
          hasBeenSold: vehicle.status === 'sold',
          salesCount: allSales.length,
          allSales: allSales, // Incluir todas las ventas para el frontend
        },
      };
    });

    return {
      status: "success",
      message: `Se encontraron ${vehicles.length} registros para la patente ${licensePlate}`,
      result: {
        vehicles: vehiclesWithEconomics,
        totalPasses: vehicles.length,
        currentStatus: vehicles[0].status,
        licensePlate,
      },
    };
  } catch (error: any) {
    throw new Error(`Error searching vehicle by plate: ${error.message}`);
  }
};

export const getVehicleCompleteHistory = async (vehicleId: string) => {
  try {
    const vehicle = await prisma.vehicle.findUnique({
      where: {
        id: vehicleId,
      },
      include: {
        entity: true,
        createdBy: {
          select: {
            name_or_social_reason: true,
            email: true,
          },
        },
        sales: {
          include: {
            soldBy: {
              select: {
                name_or_social_reason: true,
              },
            },
          },
          orderBy: {
            saleDate: 'asc', // Ventas en orden cronológico
          },
        },
        tradeInSales: {
          include: {
            vehicle: {
              select: {
                brand: true,
                model: true,
                year: true,
                licensePlate: true,
              },
            },
            soldBy: {
              select: {
                name_or_social_reason: true,
              },
            },
          },
          orderBy: {
            saleDate: 'asc', // Ventas donde fue permuta en orden cronológico
          },
        },
        costs: {
          include: {
            registeredBy: {
              select: {
                name_or_social_reason: true,
              },
            },
          },
          orderBy: {
            costDate: 'asc',
          },
        },
        history: {
          include: {
            performedBy: {
              select: {
                name_or_social_reason: true,
              },
            },
          },
          orderBy: {
            eventDate: 'asc',
          },
        },
      },
    });

    if (!vehicle) {
      return {
        status: "error",
        message: "Vehículo no encontrado",
      };
    }

    // Calcular economía
    const totalCosts = vehicle.costs.reduce((sum, cost) => {
      return sum + parseFloat(cost.amount.toString());
    }, 0);

    const purchaseCost = vehicle.costs.find(c => c.costType === 'purchase');
    const repairCosts = vehicle.costs.filter(c => c.costType === 'repair' || c.costType === 'bodywork');
    const otherCosts = vehicle.costs.filter(c => !['purchase', 'repair', 'bodywork'].includes(c.costType));

    // Un vehículo puede tener múltiples ventas (diferentes pases por la agencia)
    const allSales = vehicle.sales;
    const totalSalesPrice = allSales.reduce((sum, sale) => sum + parseFloat(sale.salePrice.toString()), 0);
    
    // Precio de compra del vehículo (costPrice)
    const purchasePrice = parseFloat(vehicle.costPrice?.toString() || '0');
    
    // Ganancia real: ventas - precio de compra - costos adicionales
    const profit = totalSalesPrice - purchasePrice - totalCosts;

    // Calcular días en la agencia
    const firstEntry = vehicle.createdAt;
    const lastSale = allSales.length > 0 ? allSales[allSales.length - 1].saleDate : null;
    const daysInAgency = lastSale 
      ? Math.floor((new Date(lastSale).getTime() - new Date(firstEntry).getTime()) / (1000 * 60 * 60 * 24))
      : Math.floor((Date.now() - new Date(firstEntry).getTime()) / (1000 * 60 * 60 * 24));

    return {
      status: "success",
      result: {
        vehicle,
        economics: {
          purchasePrice, // Precio de compra del vehículo (costPrice)
          purchaseCost: purchaseCost ? parseFloat(purchaseCost.amount.toString()) : 0, // Costo de compra registrado
          repairCosts: repairCosts.reduce((sum, c) => sum + parseFloat(c.amount.toString()), 0),
          otherCosts: otherCosts.reduce((sum, c) => sum + parseFloat(c.amount.toString()), 0),
          totalCosts,
          salePrice: totalSalesPrice,
          profit,
          profitMargin: totalSalesPrice > 0 ? ((profit / totalSalesPrice) * 100).toFixed(2) : 0,
          daysInAgency,
          costPerDay: daysInAgency > 0 ? (totalCosts / daysInAgency).toFixed(2) : 0,
        },
        timeline: [
          {
            type: 'entry',
            date: vehicle.createdAt,
            description: 'Ingreso a la agencia',
            user: vehicle.createdBy.name_or_social_reason,
          },
          ...vehicle.costs.map(cost => ({
            type: 'cost',
            date: cost.costDate,
            description: `Costo: ${cost.costType} - ${cost.description}`,
            amount: parseFloat(cost.amount.toString()),
            user: cost.registeredBy.name_or_social_reason,
          })),
          ...vehicle.history.map(h => ({
            type: 'event',
            date: h.eventDate,
            description: `${h.eventType}: ${h.description}`,
            user: h.performedBy.name_or_social_reason,
          })),
          ...(saleInfo ? [{
            type: 'sale',
            date: saleInfo.saleDate,
            description: `Venta a ${saleInfo.clientName}`,
            amount: parseFloat(saleInfo.salePrice.toString()),
            user: saleInfo.soldBy.name_or_social_reason,
          }] : []),
        ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
      },
    };
  } catch (error: any) {
    throw new Error(`Error fetching vehicle history: ${error.message}`);
  }
};

