import "dotenv/config"
import express from 'express';
import cors from 'cors';
import healthRouter from './routes/health.js';
import scansRouter from './routes/scans.js';
import meRouter from './routes/me.js';
import testingRouter from './routes/testing.js';
import businessesRouter from './routes/businesses.js';
import callLogRouter from './routes/call-log.js';
import historyRouter from './routes/history.js';
import followUpsRouter from './routes/follow-ups.js';
import saveLeadRouter from './routes/save-lead.js';
import getSaveLeadRouter from './routes/get-save-lead.js';
import callReportSubmit from "./routes/call-report.js"
import contactBox from "./routes/contactBox.js"
import contactBoxDetail from "./routes/contactBoxDetail.js"
import AIemailDraft from "./routes/aiEmailDraft.js"
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use(healthRouter);
app.use(scansRouter);
app.use(meRouter);
app.use(testingRouter);
app.use(businessesRouter);
app.use(callLogRouter);
app.use(historyRouter);
app.use(followUpsRouter);
app.use(saveLeadRouter);
app.use(getSaveLeadRouter);
app.use(callReportSubmit);
app.use(contactBox);
app.use(contactBoxDetail);
app.use(AIemailDraft)

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
