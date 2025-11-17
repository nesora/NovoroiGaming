import { Router, Request, Response } from "express";
import { GetBonusSummaryUseCase } from "@application/use-cases/get-bonus-summary.use-case";

export function createAdminRoutes(
  getBonusSummaryUseCase: GetBonusSummaryUseCase
): Router {
  const router = Router();

  router.get("/bonuses/summary", async (req: Request, res: Response) => {
    try {
      const { brand } = req.query;

      // Validate request
      if (!brand || typeof brand !== "string") {
        return res.status(400).json({
          error: "Invalid request",
          message: "brand query parameter is required and must be a string",
        });
      }

      const result = await getBonusSummaryUseCase.execute(brand);

      return res.status(200).json(result);
    } catch (error: any) {
      // Handle not found errors (brand unknown)
      if (error.message?.includes("could not be found")) {
        return res.status(404).json({
          error: "Resource Not Found",
          message: error.message,
        });
      }

      // Handle other errors
      console.error("Error getting bonus summary:", error);
      return res.status(500).json({
        error: "Internal Server Error",
        message: "An unexpected error occurred",
      });
    }
  });

  return router;
}
