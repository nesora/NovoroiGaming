import { TrackWagerUseCase } from "./track-wager.use-case";
import { PlayerRepository } from "@domain/repositories/player.repository";
import { Player } from "@domain/entities/player.entity";
import { Logger } from "@infrastructure/logger/logger.interface";

describe("TrackWagerUseCase", () => {
  let useCase: TrackWagerUseCase;
  let playerRepository: jest.Mocked<PlayerRepository>;
  let logger: jest.Mocked<Logger>;

  beforeEach(() => {
    playerRepository = {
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

    useCase = new TrackWagerUseCase(playerRepository, logger);
  });

  describe("execute", () => {
    it("should track wager and return remaining wagering for active bonus", async () => {
      // Arrange
      // Player with active bonus: wagered 500, required 6000
      const player = new Player(
        "player-2",
        "brand1",
        "regular",
        500,
        true,
        6000,
        true
      );
      playerRepository.findById.mockResolvedValue(player);
      playerRepository.save.mockResolvedValue();

      const request = {
        wagerAmount: 1000,
      };

      // Act
      const result = await useCase.execute("player-2", request);

      // Assert
      expect(result.remainingWagering).toBe(4500); // 6000 - (500 + 1000) = 4500
      expect(result.isComplete).toBe(false);
      expect(playerRepository.findById).toHaveBeenCalledWith("player-2");
      expect(playerRepository.save).toHaveBeenCalled();
    });

    it("should mark bonus as complete when wagering requirement is met", async () => {
      // Arrange
      // Player with active bonus: wagered 500, required 6000
      const player = new Player(
        "player-2",
        "brand1",
        "regular",
        500,
        true,
        6000,
        true
      );
      playerRepository.findById.mockResolvedValue(player);
      playerRepository.save.mockResolvedValue();

      const request = {
        wagerAmount: 6000,
      };

      // Act
      const result = await useCase.execute("player-2", request);

      // Assert
      expect(result.remainingWagering).toBe(0);
      expect(result.isComplete).toBe(true);
      expect(playerRepository.save).toHaveBeenCalled();
    });

    it("should throw error when player not found", async () => {
      // Arrange
      playerRepository.findById.mockResolvedValue(null);

      const request = {
        wagerAmount: 1000,
      };

      // Act & Assert
      await expect(useCase.execute("non-existent", request)).rejects.toThrow(
        "Player 'non-existent' could not be found. Please verify the player ID and try again."
      );
    });

    it("should throw error when player does not have active bonus", async () => {
      // Arrange
      // Player without active bonus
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

      const request = {
        wagerAmount: 1000,
      };

      // Act & Assert
      await expect(useCase.execute("player-1", request)).rejects.toThrow(
        "Player 'player-1' does not have an active bonus. Cannot track wager."
      );
    });
  });
});
