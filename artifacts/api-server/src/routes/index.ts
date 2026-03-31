import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import plansRouter from "./plans";
import timetableRouter from "./timetable";
import progressRouter from "./progress";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(plansRouter);
router.use(timetableRouter);
router.use(progressRouter);
router.use(dashboardRouter);

export default router;
