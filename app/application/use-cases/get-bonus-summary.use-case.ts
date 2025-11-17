import { PlayerRepository } from "@domain/repositories/player.repository";
import { BrandRepository } from "@domain/repositories/brand.repository";
import { BonusSummaryResponseDto } from "../dto/bonus-summary-response.dto";
import { Logger } from "@infrastructure/logger/logger.interface";

export class GetBonusSummaryUseCase {
  constructor(
    private readonly playerRepository: PlayerRepository,
    private readonly brandRepository: BrandRepository,
    private readonly logger: Logger
  ) {}

  async execute(brandCode: string): Promise<BonusSummaryResponseDto> {
    this.logger.info(
      `[GetBonusSummary] Getting summary for brand: ${brandCode}`
    );

    // Validate brand exists
    const brand = await this.brandRepository.findById(brandCode);
    if (!brand) {
      this.logger.error(`[GetBonusSummary] Brand not found: ${brandCode}`);
      throw new Error(
        `Brand '${brandCode}' could not be found. Please verify the brand code and try again.`
      );
    }

    // Get all players for the brand
    const allPlayers = await this.playerRepository.findAll();
    const brandPlayers = allPlayers.filter(
      (player) => player.brandId === brandCode
    );

    // Count players by status
    let not_started = 0;
    let active = 0;
    let completed = 0;

    for (const player of brandPlayers) {
      if (!player.hasReceivedWelcomeBonus) {
        // Player hasn't received welcome bonus yet
        not_started++;
      } else if (player.hasActiveBonus) {
        // Player has active bonus (received but not completed)
        active++;
      } else {
        // Player has received and completed bonus
        completed++;
      }
    }

    const summary: BonusSummaryResponseDto = {
      not_started,
      active,
      completed,
    };

    this.logger.info(
      `[GetBonusSummary] Summary for brand ${brandCode} - Not started: ${not_started}, Active: ${active}, Completed: ${completed}`
    );

    return summary;
  }
}
