import { PlayerRepository } from "@domain/repositories/player.repository";
import { BrandRepository } from "@domain/repositories/brand.repository";
import { BonusEligibilityService } from "@domain/services/bonus-eligibility.service";
import { CheckBonusEligibilityRequestDto } from "../dto/check-bonus-eligibility-request.dto";
import { CheckBonusEligibilityResponseDto } from "../dto/check-bonus-eligibility-response.dto";
import { Logger } from "@infrastructure/logger/logger.interface";

export class CheckBonusEligibilityUseCase {
  constructor(
    private readonly playerRepository: PlayerRepository,
    private readonly brandRepository: BrandRepository,
    private readonly bonusEligibilityService: BonusEligibilityService,
    private readonly logger: Logger
  ) {}

  async execute(
    request: CheckBonusEligibilityRequestDto
  ): Promise<CheckBonusEligibilityResponseDto> {
    this.logger.info(
      `[CheckBonusEligibility] Starting evaluation for player: ${request.playerId}, brand: ${request.brandCode}, deposit: ${request.depositAmount}`
    );

    const player = await this.playerRepository.findById(request.playerId);
    if (!player) {
      this.logger.error(
        `[CheckBonusEligibility] Player not found: ${request.playerId}`
      );
      throw new Error(
        `Player '${request.playerId}' could not be found. Please verify the player ID and try again.`
      );
    }

    const brand = await this.brandRepository.findById(request.brandCode);
    if (!brand) {
      this.logger.error(
        `[CheckBonusEligibility] Brand not found: ${request.brandCode}`
      );
      throw new Error(
        `Brand '${request.brandCode}' could not be found. Please verify the brand code and try again.`
      );
    }

    // Validate that player belongs to the requested brand
    if (player.brandId !== request.brandCode) {
      this.logger.warn(
        `[CheckBonusEligibility] Brand mismatch - Player ${request.playerId} belongs to ${player.brandId}, but request is for ${request.brandCode}`
      );
      throw new Error(
        `Player ${request.playerId} belongs to brand ${player.brandId}, but request is for brand ${request.brandCode}`
      );
    }

    const result = this.bonusEligibilityService.evaluateEligibility(
      player,
      brand,
      request.depositAmount
    );

    this.logger.info(
      `[CheckBonusEligibility] Evaluation complete - Player: ${request.playerId}, Eligible: ${result.isEligible}, Bonus: ${result.bonusAmount}, Remaining: ${result.remainingWagering}`
    );

    return {
      isEligible: result.isEligible,
      bonusAmount: result.bonusAmount,
      totalWageringRequired: result.totalWageringRequired,
      remainingWagering: result.remainingWagering,
      reason: result.reason,
    };
  }
}
