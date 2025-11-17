export interface CheckBonusEligibilityResponseDto {
  isEligible: boolean;
  bonusAmount: number;
  totalWageringRequired: number;
  remainingWagering: number;
  reason?: string;
}
