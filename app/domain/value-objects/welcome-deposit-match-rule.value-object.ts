import { PlayerSegment } from "@domain/entities/player.entity";

export class WelcomeDepositMatchRule {
  constructor(
    public readonly maxBonusAmount: number,
    public readonly matchPercentage: number,
    public readonly wageringMultiplier: number,
    public readonly eligibleSegments: PlayerSegment[]
  ) {}

  isSegmentEligible(segment: PlayerSegment): boolean {
    return this.eligibleSegments.includes(segment);
  }

  // Calculate bonus amount based on deposit and match percentage, capped by maxBonusAmount
  // Example: depositAmount=4000, matchPercentage=100%, maxBonusAmount=200
  // return Math.min(4000, 200) = 200
  calculateBonus(depositAmount: number): number {
    const bonusFromMatch = (depositAmount * this.matchPercentage) / 100;
    return Math.min(bonusFromMatch, this.maxBonusAmount);
  }

  calculateWageringRequirement(bonusAmount: number): number {
    return bonusAmount * this.wageringMultiplier;
  }
}
