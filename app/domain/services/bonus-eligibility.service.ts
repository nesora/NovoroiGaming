import { Player } from '@domain/entities/player.entity';
import { Brand } from '@domain/entities/brand.entity';
import { BonusEligibilityResult } from '@domain/value-objects/bonus-eligibility-result.value-object';

export class BonusEligibilityService {
  evaluateEligibility(
    player: Player,
    brand: Brand,
    depositAmount: number,
  ): BonusEligibilityResult {
    // If player already has an active bonus, show remaining wagering for that bonus
    if (player.hasActiveBonus) {
      const remainingWagering = player.activeBonusWageringRequired - player.totalWagered;
      return new BonusEligibilityResult(
        false,
        0,
        0,
        remainingWagering,
        `Player has an active bonus. Remaining wagering: ${remainingWagering}`,
      );
    }

    // If player has already received and completed welcome bonus
    if (player.hasReceivedWelcomeBonus && !player.hasActiveBonus) {
      return new BonusEligibilityResult(
        false,
        0,
        0,
        0,
        'Player has already received and completed the welcome bonus',
      );
    }

    // Check if player's segment is eligible for brand's bonus rule
    if (!brand.bonusRule.isSegmentEligible(player.segment)) {
      return new BonusEligibilityResult(
        false,
        0,
        0,
        0,
        `Player segment '${player.segment}' is not eligible for this brand's bonus`,
      );
    }

    // Calculate bonus amount from deposit
    const bonusAmount = brand.bonusRule.calculateBonus(depositAmount);

    // Calculate total wagering required
    const totalWageringRequired = brand.bonusRule.calculateWageringRequirement(bonusAmount);

    // Calculate remaining wagering (for new bonus)
    const remainingWagering = Math.max(0, totalWageringRequired - player.totalWagered);

    return new BonusEligibilityResult(
      true,
      bonusAmount,
      totalWageringRequired,
      remainingWagering,
    );
  }
}

