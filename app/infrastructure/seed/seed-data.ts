import { Brand } from "../../domain/entities/brand.entity";
import { Player } from "../../domain/entities/player.entity";
import { WelcomeDepositMatchRule } from "../../domain/value-objects/welcome-deposit-match-rule.value-object";
import { PlayerSegment } from "../../domain/entities/player.entity";
import { BrandRepository } from "../../domain/repositories/brand.repository";
import { PlayerRepository } from "../../domain/repositories/player.repository";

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
  const players: Player[] = [
    // player-1: brand1, VIP, 0 wagered, not received bonus
    new Player("player-1", "brand1", "VIP", 0, false),
    // player-2: brand1, regular, 500 wagered, not received bonus
    new Player("player-2", "brand1", "regular", 500, false),
    // player-3: brand2, VIP, 0 wagered, not received bonus
    new Player("player-3", "brand2", "VIP", 0, false),
    // player-4: brand1, regular, 0 wagered, already received bonus
    new Player("player-4", "brand1", "regular", 0, true),
    // player-5: brand2, regular, 1000 wagered, not received bonus (but brand2 only allows VIP)
    new Player("player-5", "brand2", "regular", 1000, false),
  ];

  console.log(" Seeding players:");
  for (const player of players) {
    await playerRepository.save(player);
    console.log(
      `  ✓ ${player.id} | Brand: ${player.brandId} | Segment: ${player.segment} | Wagered: ${player.totalWagered} | Bonus received: ${player.hasReceivedWelcomeBonus}`
    );
  }
  console.log(`\n Successfully seeded ${players.length} players\n`);
}
