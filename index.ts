import express from "express";
import swaggerUi from "swagger-ui-express";
import { InMemoryBrandRepository } from "@infrastructure/repositories/in-memory-brand.repository";
import { InMemoryPlayerRepository } from "@infrastructure/repositories/in-memory-player.repository";
import { seedData } from "@infrastructure/seed/seed-data";
import { BonusEligibilityService } from "@domain/services/bonus-eligibility.service";
import { CheckBonusEligibilityUseCase } from "@application/use-cases/check-bonus-eligibility.use-case";
import { TrackWagerUseCase } from "@application/use-cases/track-wager.use-case";
import { GetBonusSummaryUseCase } from "@application/use-cases/get-bonus-summary.use-case";
import { createBonusRoutes } from "@interface/routes/bonus.routes";
import { createAdminRoutes } from "@interface/routes/admin.routes";
import { ConsoleLogger } from "@infrastructure/logger/console-logger";

const app = express();
app.use(express.json());

// Create repository instances
const brandRepository = new InMemoryBrandRepository();
const playerRepository = new InMemoryPlayerRepository();

// Create logger
const logger = new ConsoleLogger();

// Create domain service
const bonusEligibilityService = new BonusEligibilityService();

// Create use cases
const checkBonusEligibilityUseCase = new CheckBonusEligibilityUseCase(
  playerRepository,
  brandRepository,
  bonusEligibilityService,
  logger
);

const trackWagerUseCase = new TrackWagerUseCase(playerRepository, logger);

const getBonusSummaryUseCase = new GetBonusSummaryUseCase(
  playerRepository,
  brandRepository,
  logger
);

// Setup routes
app.use(
  "/api/v1/bonuses",
  createBonusRoutes(checkBonusEligibilityUseCase, trackWagerUseCase)
);

app.use("/api/v1/admin", createAdminRoutes(getBonusSummaryUseCase));

// Seed data and start server
seedData(brandRepository, playerRepository)
  .then(() => {
    console.log("Seed data loaded successfully");

    // Load Swagger documentation after seed (lazy load)
    return import("@infrastructure/config/swagger.config")
      .then(({ swaggerSpec }) => {
        app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
      })
      .catch((error) => {
        console.warn("Swagger UI setup failed:", error);
      });
  })
  .then(() => {
    const PORT = process.env.PORT || 3000;
    const server = app.listen(PORT);

    // Keep server alive
    server.keepAliveTimeout = 65000;
    server.headersTimeout = 66000;

    // Wait for server to start listening
    server.on("listening", () => {
      console.log("***********************************************");
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`Swagger documentation: http://localhost:${PORT}/api-docs`);
      console.log("Press Ctrl+C to stop the server");
    });

    // Handle graceful shutdown
    const shutdown = () => {
      console.log("\nShutting down server...");
      server.close(() => {
        console.log("HTTP server closed");
        process.exit(0);
      });
    };

    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);
  })
  .catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
  });
