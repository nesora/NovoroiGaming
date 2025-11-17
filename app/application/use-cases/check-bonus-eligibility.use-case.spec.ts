import { CheckBonusEligibilityUseCase } from "./check-bonus-eligibility.use-case";
import { PlayerRepository } from "@domain/repositories/player.repository";
import { BrandRepository } from "@domain/repositories/brand.repository";
import { BonusEligibilityService } from "@domain/services/bonus-eligibility.service";
import { Player } from "@domain/entities/player.entity";
import { Brand } from "@domain/entities/brand.entity";
import { WelcomeDepositMatchRule } from "@domain/value-objects/welcome-deposit-match-rule.value-object";
import { Logger } from "@infrastructure/logger/logger.interface";

describe("CheckBonusEligibilityUseCase", () => {
  let useCase: CheckBonusEligibilityUseCase;
  let playerRepository: jest.Mocked<PlayerRepository>;
  let brandRepository: jest.Mocked<BrandRepository>;
  let bonusEligibilityService: jest.Mocked<BonusEligibilityService>;
  let logger: jest.Mocked<Logger>;

  beforeEach(() => {
    playerRepository = {
      findById: jest.fn(),
      findAll: jest.fn(),
      save: jest.fn(),
    };

    brandRepository = {
      findById: jest.fn(),
      findAll: jest.fn(),
      save: jest.fn(),
    };

    bonusEligibilityService = {
      evaluateEligibility: jest.fn(),
    } as any;

    logger = {
      info: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    useCase = new CheckBonusEligibilityUseCase(
      playerRepository,
      brandRepository,
      bonusEligibilityService,
      logger
    );
  });

  describe("execute", () => {
    it("should return eligibility result for eligible player", async () => {
      // Arrange
      const player = new Player(
        "player-1",
        "brand1",
        "VIP",
        0,
        false,
        0,
        false
      );
      const bonusRule = new WelcomeDepositMatchRule(200, 100, 30, [
        "VIP",
        "regular",
      ]);
      const brand = new Brand("brand1", "Brand 1", bonusRule);

      playerRepository.findById.mockResolvedValue(player);
      brandRepository.findById.mockResolvedValue(brand);
      bonusEligibilityService.evaluateEligibility.mockReturnValue({
        isEligible: true,
        bonusAmount: 100,
        totalWageringRequired: 3000,
        remainingWagering: 3000,
      });

      const request = {
        playerId: "player-1",
        brandCode: "brand1",
        depositAmount: 100,
      };

      // Act
      const result = await useCase.execute(request);

      // Assert
      expect(result.isEligible).toBe(true);
      expect(result.bonusAmount).toBe(100);
      expect(result.totalWageringRequired).toBe(3000);
      expect(result.remainingWagering).toBe(3000);
      expect(playerRepository.findById).toHaveBeenCalledWith("player-1");
      expect(brandRepository.findById).toHaveBeenCalledWith("brand1");
      expect(bonusEligibilityService.evaluateEligibility).toHaveBeenCalledWith(
        player,
        brand,
        100
      );
    });

    it("should return not eligible result for player with active bonus", async () => {
      // Arrange
      const player = new Player(
        "player-2",
        "brand1",
        "regular",
        500,
        true,
        6000,
        true
      );
      const bonusRule = new WelcomeDepositMatchRule(200, 100, 30, [
        "VIP",
        "regular",
      ]);
      const brand = new Brand("brand1", "Brand 1", bonusRule);

      playerRepository.findById.mockResolvedValue(player);
      brandRepository.findById.mockResolvedValue(brand);
      bonusEligibilityService.evaluateEligibility.mockReturnValue({
        isEligible: false,
        bonusAmount: 0,
        totalWageringRequired: 0,
        remainingWagering: 5500,
        reason: "Player has an active bonus. Remaining wagering: 5500",
      });

      const request = {
        playerId: "player-2",
        brandCode: "brand1",
        depositAmount: 100,
      };

      // Act
      const result = await useCase.execute(request);

      // Assert
      expect(result.isEligible).toBe(false);
      expect(result.remainingWagering).toBe(5500);
      expect(result.reason).toContain("active bonus");
    });

    it("should throw error when player not found", async () => {
      // Arrange
      playerRepository.findById.mockResolvedValue(null);
      const request = {
        playerId: "non-existent",
        brandCode: "brand1",
        depositAmount: 100,
      };

      // Act & Assert
      await expect(useCase.execute(request)).rejects.toThrow(
        "Player 'non-existent' could not be found. Please verify the player ID and try again."
      );
    });

    it("should throw error when brand not found", async () => {
      // Arrange
      const player = new Player(
        "player-1",
        "brand1",
        "VIP",
        0,
        false,
        0,
        false
      );
      playerRepository.findById.mockResolvedValue(player);
      brandRepository.findById.mockResolvedValue(null);

      const request = {
        playerId: "player-1",
        brandCode: "brand1",
        depositAmount: 100,
      };

      // Act & Assert
      await expect(useCase.execute(request)).rejects.toThrow(
        "Brand 'brand1' could not be found. Please verify the brand code and try again."
      );
    });

    it("should throw error when player belongs to different brand", async () => {
      // Arrange
      const player = new Player(
        "player-1",
        "brand1",
        "VIP",
        0,
        false,
        0,
        false
      );
      const bonusRule = new WelcomeDepositMatchRule(150, 150, 35, ["VIP"]);
      const brand = new Brand("brand2", "Brand 2", bonusRule);

      playerRepository.findById.mockResolvedValue(player);
      brandRepository.findById.mockResolvedValue(brand);

      const request = {
        playerId: "player-1",
        brandCode: "brand2", // Different from player.brandId (brand1)
        depositAmount: 100,
      };

      // Act & Assert
      await expect(useCase.execute(request)).rejects.toThrow(
        "Player player-1 belongs to brand brand1, but request is for brand brand2"
      );
    });
  });
});
