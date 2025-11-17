import { Player } from '../../domain/entities/player.entity';
import { PlayerRepository } from '../../domain/repositories/player.repository';

export class InMemoryPlayerRepository implements PlayerRepository {
  private players: Map<string, Player> = new Map();

  async findById(playerId: string): Promise<Player | null> {
    return this.players.get(playerId) || null;
  }

  async findAll(): Promise<Player[]> {
    return Array.from(this.players.values());
  }

  async save(player: Player): Promise<void> {
    this.players.set(player.id, player);
  }
}

