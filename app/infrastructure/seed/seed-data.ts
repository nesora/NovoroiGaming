import { Brand } from "@domain/entities/brand.entity";
import { Player } from "@domain/entities/player.entity";
import { WelcomeDepositMatchRule } from "@domain/value-objects/welcome-deposit-match-rule.value-object";
import { PlayerSegment } from "@domain/entities/player.entity";
import { BrandRepository } from "@domain/repositories/brand.repository";
import { PlayerRepository } from "@domain/repositories/player.repository";

export async function seedData(
  brandRepository: BrandRepository,
  playerRepository: PlayerRepository
): Promise<void> {
  // Seed Brands
  // Brand 1: maxBonusAmount 200, 100% match, 30x wagering, eligible: VIP + regular
  const brand1Rule = new WelcomeDepositMatchRule(
    200, // maxBonusAmount
    100, // matchPercentage (100%)
    30, // wageringMultiplier (30x)
    ["VIP", "regular"] as PlayerSegment[] // eligibleSegments
  );

  const brand1 = new Brand("brand1", "Brand 1", brand1Rule);
  await brandRepository.save(brand1);

  // Brand 2: maxBonusAmount 150, 150% match, 35x wagering, eligible: only VIP
  const brand2Rule = new WelcomeDepositMatchRule(
    150, // maxBonusAmount
    150, // matchPercentage (150%)
    35, // wageringMultiplier (35x)
    ["VIP"] as PlayerSegment[] // eligibleSegments (only VIP)
  );

  const brand2 = new Brand("brand2", "Brand 2", brand2Rule);
  await brandRepository.save(brand2);

  // Seed Players
  // Calculate wagering requirements for examples:
  // Brand1: 100% match, max 200, 30x -> deposit 200 = bonus 200, wagering 6000
  // Brand2: 150% match, max 150, 35x -> deposit 100 = bonus 150, wagering 5250
  const players: Player[] = [
    // player-1: brand1, VIP, 0 wagered, not received bonus (can receive)
    new Player("player-1", "brand1", "VIP", 0, false, 0, false),
    // player-2: brand1, regular, received bonus 200 (wagering 6000), wagered 500, active bonus (cannot receive new)
    new Player("player-2", "brand1", "regular", 500, true, 6000, true),
    // player-3: brand1, VIP, 0 wagered, not received bonus (can receive)
    new Player("player-3", "brand1", "VIP", 0, false, 0, false),
    // player-4: brand2, regular, received bonus 200 (wagering 6000), wagered 6500, completed (cannot receive new)
    new Player("player-4", "brand2", "regular", 6500, true, 6000, false),
    // player-5: brand2, regular, 1000 wagered, not received bonus (but brand2 only allows VIP, so cannot receive)
    new Player("player-5", "brand2", "regular", 1000, false, 0, false),
  ];

  console.log(" Seeding players:");
  for (const player of players) {
    await playerRepository.save(player);
    const activeBonusStatus = player.hasActiveBonus
      ? `Active (${
          player.activeBonusWageringRequired - player.totalWagered
        } remaining)`
      : player.hasReceivedWelcomeBonus
      ? "Completed"
      : "None";
    console.log(
      ` ${player.id} | Brand: ${player.brandId} | Segment: ${player.segment} | Wagered: ${player.totalWagered} | Bonus: ${activeBonusStatus}`
    );
  }
  console.log(`\n Successfully seeded ${players.length} players\n`);
}
