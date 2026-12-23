import "dotenv/config"
import express from 'express';
import cors from 'cors';
import healthRouter from './routes/health.js';
import addMarketRouter from './routes/add-market.js';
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
import getApiAuthGmail from "./routes/getApiAuthGmail.js"
import ApiCallbackGoogle from "./routes/apiCallbackGoogle.js"
import gmailConnection from "./routes/gmailConnection.js"
import sendEmail from "./routes/sendEmail.js"
import getCitiesInfo from "./routes/getCitiesInfo.js"
import industriesRouter from "./routes/industries.js"
import zoneScan from "./routes/zone-scan.js"
import overviewStat from "./routes/overview-stat.js"
import googleSearch from "./routes/googleSearch.js"
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use(healthRouter);
app.use(addMarketRouter);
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
app.use(AIemailDraft);
app.use(getApiAuthGmail);
app.use(ApiCallbackGoogle);
app.use(gmailConnection);
app.use(sendEmail);
app.use(getCitiesInfo);
app.use(industriesRouter);
app.use(zoneScan);
app.use(overviewStat);
app.use(googleSearch);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
