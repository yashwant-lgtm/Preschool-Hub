import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import classesRouter from "./classes";
import staffRouter from "./staff";
import studentsRouter from "./students";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(classesRouter);
router.use(staffRouter);
router.use(studentsRouter);

export default router;
