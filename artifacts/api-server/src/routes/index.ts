import { Router, type IRouter } from "express";
import healthRouter from "./health";
import plansRouter from "./plans";
import progressRouter from "./progress";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(plansRouter);
router.use(progressRouter);
router.use(dashboardRouter);

export default router;
