import { WelcomeDepositMatchRule } from "@domain/value-objects/welcome-deposit-match-rule.value-object";

export class Brand {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly bonusRule: WelcomeDepositMatchRule
  ) {
    if (!id || id.trim().length === 0) {
      throw new Error("Brand ID is required");
    }
    if (!name || name.trim().length === 0) {
      throw new Error("Brand name is required");
    }
  }
}
