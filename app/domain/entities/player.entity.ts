export type PlayerSegment = "VIP" | "regular";

export class Player {
  constructor(
    public readonly id: string,
    public readonly brandId: string,
    public readonly segment: PlayerSegment,
    public readonly totalWagered: number,
    public readonly hasReceivedWelcomeBonus: boolean,
    public readonly activeBonusWageringRequired: number = 0,
    public readonly hasActiveBonus: boolean = false
  ) {
    if (!id || id.trim().length === 0) {
      throw new Error("Player ID is required");
    }
    if (!brandId || brandId.trim().length === 0) {
      throw new Error("Brand ID is required");
    }
    if (totalWagered < 0) {
      throw new Error("Total wagered cannot be negative");
    }
  }

  canReceiveWelcomeBonus(): boolean {
    return !this.hasReceivedWelcomeBonus;
  }

  updateWagering(additionalWagering: number): Player {
    if (additionalWagering < 0) {
      throw new Error("Additional wagering cannot be negative");
    }
    const newTotalWagered = this.totalWagered + additionalWagering;
    const stillHasActiveBonus =
      this.hasActiveBonus && newTotalWagered < this.activeBonusWageringRequired;
    return new Player(
      this.id,
      this.brandId,
      this.segment,
      newTotalWagered,
      this.hasReceivedWelcomeBonus,
      this.activeBonusWageringRequired,
      stillHasActiveBonus
    );
  }

  markWelcomeBonusReceived(wageringRequired: number): Player {
    return new Player(
      this.id,
      this.brandId,
      this.segment,
      this.totalWagered,
      true,
      wageringRequired,
      true
    );
  }
}
