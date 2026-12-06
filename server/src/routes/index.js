import { Router } from 'express';
import { healthRouter } from './health.routes.js';
import { authRouter } from './auth.routes.js';
import { categoriesRouter } from './categories.routes.js';
import { accountsRouter } from './accounts.routes.js';
import { settingsRouter } from './settings.routes.js';
import { transactionsRouter } from './transactions.routes.js';
import { transfersRouter } from './transfers.routes.js';
import { budgetsRouter } from './budgets.routes.js';
import { fxRouter } from './fx.routes.js';
import { statsRouter } from './stats.routes.js';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/categories', categoriesRouter);
apiRouter.use('/accounts', accountsRouter);
apiRouter.use('/settings', settingsRouter);
apiRouter.use('/transactions', transactionsRouter);
apiRouter.use('/transfers', transfersRouter);
apiRouter.use('/budgets', budgetsRouter);
apiRouter.use('/fx', fxRouter);
apiRouter.use('/stats', statsRouter);