import { PlayerRepository } from "@domain/repositories/player.repository";
import { TrackWagerRequestDto } from "../dto/track-wager-request.dto";
import { TrackWagerResponseDto } from "../dto/track-wager-response.dto";
import { Logger } from "@infrastructure/logger/logger.interface";

export class TrackWagerUseCase {
  constructor(
    private readonly playerRepository: PlayerRepository,
    private readonly logger: Logger
  ) {}

  async execute(
    playerId: string,
    request: TrackWagerRequestDto
  ): Promise<TrackWagerResponseDto> {
    this.logger.info(
      `[TrackWager] Starting wager tracking for player: ${playerId}, wager amount: ${request.wagerAmount}`
    );

    const player = await this.playerRepository.findById(playerId);
    if (!player) {
      this.logger.error(`[TrackWager] Player not found: ${playerId}`);
      throw new Error(
        `Player '${playerId}' could not be found. Please verify the player ID and try again.`
      );
    }

    // Check if player has an active bonus
    if (!player.hasActiveBonus) {
      this.logger.warn(
        `[TrackWager] Player ${playerId} does not have an active bonus`
      );
      throw new Error(
        `Player '${playerId}' does not have an active bonus. Cannot track wager.`
      );
    }

    this.logger.info(
      `[TrackWager] Player ${playerId} - Current wagered: ${player.totalWagered}, Required: ${player.activeBonusWageringRequired}`
    );

    // Update player's wagering
    const updatedPlayer = player.updateWagering(request.wagerAmount);

    // Save updated player
    await this.playerRepository.save(updatedPlayer);

    // Calculate remaining wagering
    const remainingWagering = Math.max(
      0,
      updatedPlayer.activeBonusWageringRequired - updatedPlayer.totalWagered
    );

    // Check if bonus is complete
    const isComplete = !updatedPlayer.hasActiveBonus;

    this.logger.info(
      `[TrackWager] Wager tracked - Player: ${playerId}, New total wagered: ${updatedPlayer.totalWagered}, Remaining: ${remainingWagering}, Complete: ${isComplete}`
    );

    return {
      remainingWagering,
      isComplete,
    };
  }
}
