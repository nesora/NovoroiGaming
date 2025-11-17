export class BonusEligibilityResult {
  constructor(
    public readonly isEligible: boolean,
    public readonly bonusAmount: number,
    public readonly totalWageringRequired: number,
    public readonly remainingWagering: number,
    public readonly reason?: string
  ) {}
}
