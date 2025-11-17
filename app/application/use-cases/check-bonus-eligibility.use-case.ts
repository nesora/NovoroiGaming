import { PlayerRepository } from "@domain/repositories/player.repository";
import { BrandRepository } from "@domain/repositories/brand.repository";
import { BonusEligibilityService } from "@domain/services/bonus-eligibility.service";
import { CheckBonusEligibilityRequestDto } from "../dto/check-bonus-eligibility-request.dto";
import { CheckBonusEligibilityResponseDto } from "../dto/check-bonus-eligibility-response.dto";

export class CheckBonusEligibilityUseCase {
  constructor(
    private readonly playerRepository: PlayerRepository,
    private readonly brandRepository: BrandRepository,
    private readonly bonusEligibilityService: BonusEligibilityService
  ) {}

  async execute(
    request: CheckBonusEligibilityRequestDto
  ): Promise<CheckBonusEligibilityResponseDto> {
    const player = await this.playerRepository.findById(request.playerId);
    if (!player) {
      throw new Error(
        `Player '${request.playerId}' could not be found. Please verify the player ID and try again.`
      );
    }

    const brand = await this.brandRepository.findById(request.brandCode);
    if (!brand) {
      throw new Error(
        `Brand '${request.brandCode}' could not be found. Please verify the brand code and try again.`
      );
    }

    // Validate that player belongs to the requested brand
    if (player.brandId !== request.brandCode) {
      throw new Error(
        `Player ${request.playerId} belongs to brand ${player.brandId}, but request is for brand ${request.brandCode}`
      );
    }

    const result = this.bonusEligibilityService.evaluateEligibility(
      player,
      brand,
      request.depositAmount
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
