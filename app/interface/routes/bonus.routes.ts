import { Router, Request, Response } from "express";
import { CheckBonusEligibilityUseCase } from "@application/use-cases/check-bonus-eligibility.use-case";
import { TrackWagerUseCase } from "@application/use-cases/track-wager.use-case";
import { CheckBonusEligibilityRequestDto } from "@application/dto/check-bonus-eligibility-request.dto";
import { TrackWagerRequestDto } from "@application/dto/track-wager-request.dto";

export function createBonusRoutes(
  checkBonusEligibilityUseCase: CheckBonusEligibilityUseCase,
  trackWagerUseCase: TrackWagerUseCase
): Router {
  const router = Router();

  router.post("/evaluate", async (req: Request, res: Response) => {
    try {
      const { playerId, brandCode, depositAmount } = req.body;

      // Validate request
      if (!playerId || typeof playerId !== "string") {
        return res.status(400).json({
          error: "Invalid request",
          message: "playerId is required and must be a string",
        });
      }

      if (!brandCode || typeof brandCode !== "string") {
        return res.status(400).json({
          error: "Invalid request",
          message: "brandCode is required and must be a string",
        });
      }

      if (
        !depositAmount ||
        typeof depositAmount !== "number" ||
        depositAmount <= 0
      ) {
        return res.status(400).json({
          error: "Invalid request",
          message: "depositAmount is required and must be a positive number",
        });
      }

      const request: CheckBonusEligibilityRequestDto = {
        playerId,
        brandCode,
        depositAmount,
      };

      const result = await checkBonusEligibilityUseCase.execute(request);

      return res.status(200).json({
        eligible: result.isEligible,
        bonusAmount: result.bonusAmount,
        totalWageringRequired: result.totalWageringRequired,
        remainingWagering: result.remainingWagering,
        reason: result.reason,
      });
    } catch (error: any) {
      // Handle not found errors (player or brand unknown)
      if (error.message?.includes("could not be found")) {
        return res.status(404).json({
          error: "Resource Not Found",
          message: error.message,
        });
      }

      // Handle brand mismatch errors (validation error)
      if (error.message?.includes("belongs to brand")) {
        return res.status(400).json({
          error: "Bad Request",
          message: error.message,
        });
      }

      // Handle other errors
      console.error("Error evaluating bonus eligibility:", error);
      return res.status(500).json({
        error: "Internal Server Error",
        message: "An unexpected error occurred",
      });
    }
  });

  router.post("/:playerId/wager", async (req: Request, res: Response) => {
    try {
      const { playerId } = req.params;
      const { wagerAmount } = req.body;

      // Validate request
      if (!playerId || typeof playerId !== "string") {
        return res.status(400).json({
          error: "Invalid request",
          message: "playerId is required and must be a string",
        });
      }

      if (!wagerAmount || typeof wagerAmount !== "number" || wagerAmount <= 0) {
        return res.status(400).json({
          error: "Invalid request",
          message: "wagerAmount is required and must be a positive number",
        });
      }

      const request: TrackWagerRequestDto = {
        wagerAmount,
      };

      const result = await trackWagerUseCase.execute(playerId, request);

      return res.status(200).json({
        remainingWagering: result.remainingWagering,
        isComplete: result.isComplete,
      });
    } catch (error: any) {
      // Handle not found errors (player unknown)
      if (error.message?.includes("could not be found")) {
        return res.status(404).json({
          error: "Resource Not Found",
          message: error.message,
        });
      }

      // Handle no active bonus error
      if (error.message?.includes("does not have an active bonus")) {
        return res.status(400).json({
          error: "Bad Request",
          message: error.message,
        });
      }

      // Handle other errors
      console.error("Error tracking wager:", error);
      return res.status(500).json({
        error: "Internal Server Error",
        message: "An unexpected error occurred",
      });
    }
  });

  return router;
}
