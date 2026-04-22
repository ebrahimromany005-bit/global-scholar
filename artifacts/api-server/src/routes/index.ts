import { Router, type IRouter } from "express";
import healthRouter from "./health";
import opportunitiesRouter from "./opportunities";
import countriesRouter from "./countries";
import statsRouter from "./stats";
import applicationsRouter from "./applications";
import documentsRouter from "./documents";
import savedRouter from "./saved";
import resourcesRouter from "./resources";
import chatbotRouter from "./chatbot";

const router: IRouter = Router();

router.use(healthRouter);
router.use(opportunitiesRouter);
router.use(countriesRouter);
router.use(statsRouter);
router.use(applicationsRouter);
router.use(documentsRouter);
router.use(savedRouter);
router.use(resourcesRouter);
router.use(chatbotRouter);

export default router;
