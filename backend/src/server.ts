import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import searchRoutes from "./routes/search.routes.js";
import ministriesRoutes from "./routes/ministries.routes.js";
import agenciesRoutes from "./routes/agencies.routes.js";
import motherProjectsRoutes from "./routes/mother-projects.routes.js";
import opportunitiesRoutes from "./routes/opportunities.routes.js";
import contactsRoutes from "./routes/contacts.routes.js";
import teamRoutes from "./routes/team.routes.js";
import activitiesRoutes from "./routes/activities.routes.js";
import catalogRoutes from "./routes/catalog.routes.js";
import importsRoutes from "./routes/imports.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import tendersRoutes from "./routes/tenders.routes.js";

const app = express();
const PORT = Number(process.env.PORT || 5001);

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

app.get("/api/v1/health", (_req, res) => {
  res.json({
    success: true,
    data: { status: "ok", service: "egov-backend", timestamp: new Date().toISOString() },
    error: null,
  });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/search", searchRoutes);
app.use("/api/v1/ministries", ministriesRoutes);
app.use("/api/v1/agencies", agenciesRoutes);
app.use("/api/v1/mother-projects", motherProjectsRoutes);
app.use("/api/v1/opportunities", opportunitiesRoutes);
app.use("/api/v1/contacts", contactsRoutes);
app.use("/api/v1/team", teamRoutes);
app.use("/api/v1/activities", activitiesRoutes);
app.use("/api/v1/catalog", catalogRoutes);
app.use("/api/v1/imports", importsRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/tenders", tendersRoutes);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("[API Error]", err);
  res.status(500).json({
    success: false,
    data: null,
    error: process.env.NODE_ENV === "development" ? err.message : "Internal server error",
  });
});

app.listen(PORT, () => {
  console.log(`e-Gov Express API running on http://localhost:${PORT}`);
});
