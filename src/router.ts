import { Router } from "express";
import authRoutes from "./Authentication/routes/authentication-routes";
import entityRoutes from "./Authentication/routes/entities-routes";
import userRoutes from "./Authentication/routes/user-routes";
import groqRouter from "./groq_IA/routes/groq-routes";
import categoryRoutes from "./Categories/routes/categoriesRoutes";
import subCategoryRoutes from "./Subcategories/routes/subCategoryRoutes";
import vehicleRoutes from "./Vehicles/routes/vehicleRoutes";
import salesRoutes from "./Sales/routes/salesRoutes";
import analyticsRoutes from "./Analytics/routes/analyticsRoutes";
import vehicleCostsRoutes from "./VehicleCosts/routes/vehicleCostsRoutes";
import expensesRoutes from "./Expenses/routes/expensesRoutes";
import employeesRoutes from "./Employees/routes/employeesRoutes";
import contactsRoutes from "./Contacts/routes/contactsRoutes";
import budgetsRoutes from "./Budgets/routes/budgetsRoutes";
import cashBoxRoutes from "./CashBox/routes/cashBoxRoutes";
const router = Router();

// Ruta de prueba
router.get("/test", (req, res) => {
  res.json({ message: "API funcionando correctamente" });
});

router.use("/auth", authRoutes)
router.use("/entity", entityRoutes)
router.use("/user", userRoutes)
router.use("/ia", groqRouter)
router.use("/category", categoryRoutes)
router.use("/subcategory", subCategoryRoutes)
router.use("/vehicles", vehicleRoutes)
router.use("/sales", salesRoutes)
router.use("/analytics", analyticsRoutes)
router.use("/vehicle-costs", vehicleCostsRoutes)
router.use("/expenses", expensesRoutes)
router.use("/employees", employeesRoutes)
router.use("/contacts", contactsRoutes)
router.use("/budgets", budgetsRoutes)
router.use("/cashbox", cashBoxRoutes)

export default router;
