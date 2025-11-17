import { GetBonusSummaryUseCase } from "./get-bonus-summary.use-case";
import { PlayerRepository } from "@domain/repositories/player.repository";
import { BrandRepository } from "@domain/repositories/brand.repository";
import { Player } from "@domain/entities/player.entity";
import { Brand } from "@domain/entities/brand.entity";
import { WelcomeDepositMatchRule } from "@domain/value-objects/welcome-deposit-match-rule.value-object";
import { Logger } from "@infrastructure/logger/logger.interface";

describe("GetBonusSummaryUseCase", () => {
  let useCase: GetBonusSummaryUseCase;
  let playerRepository: jest.Mocked<PlayerRepository>;
  let brandRepository: jest.Mocked<BrandRepository>;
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

    logger = {
      info: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    };

    useCase = new GetBonusSummaryUseCase(
      playerRepository,
      brandRepository,
      logger
    );
  });

  describe("execute", () => {
    it("should return correct summary counts for brand", async () => {
      // Arrange
      const bonusRule = new WelcomeDepositMatchRule(200, 100, 30, [
        "VIP",
        "regular",
      ]);
      const brand = new Brand("brand1", "Brand 1", bonusRule);

      // Players for brand1:
      // - player-1: not_started (hasReceivedWelcomeBonus = false)
      // - player-2: active (hasReceivedWelcomeBonus = true, hasActiveBonus = true)
      // - player-3: not_started (hasReceivedWelcomeBonus = false)
      const players: Player[] = [
        new Player("player-1", "brand1", "VIP", 0, false, 0, false), // not_started
        new Player("player-2", "brand1", "regular", 500, true, 6000, true), // active
        new Player("player-3", "brand1", "VIP", 0, false, 0, false), // not_started
        new Player("player-4", "brand2", "regular", 6500, true, 6000, false), // completed (different brand)
      ];

      brandRepository.findById.mockResolvedValue(brand);
      playerRepository.findAll.mockResolvedValue(players);

      // Act
      const result = await useCase.execute("brand1");

      // Assert
      expect(result.not_started).toBe(2);
      expect(result.active).toBe(1);
      expect(result.completed).toBe(0);
      expect(brandRepository.findById).toHaveBeenCalledWith("brand1");
      expect(playerRepository.findAll).toHaveBeenCalled();
    });

    it("should return correct summary with completed players", async () => {
      // Arrange
      const bonusRule = new WelcomeDepositMatchRule(150, 150, 35, ["VIP"]);
      const brand = new Brand("brand2", "Brand 2", bonusRule);

      const players: Player[] = [
        new Player("player-4", "brand2", "regular", 6500, true, 6000, false), // completed
        new Player("player-5", "brand2", "regular", 1000, false, 0, false), // not_started
      ];

      brandRepository.findById.mockResolvedValue(brand);
      playerRepository.findAll.mockResolvedValue(players);

      // Act
      const result = await useCase.execute("brand2");

      // Assert
      expect(result.not_started).toBe(1);
      expect(result.active).toBe(0);
      expect(result.completed).toBe(1);
    });

    it("should throw error when brand not found", async () => {
      // Arrange
      brandRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(useCase.execute("non-existent")).rejects.toThrow(
        "Brand 'non-existent' could not be found. Please verify the brand code and try again."
      );
    });
  });
});
