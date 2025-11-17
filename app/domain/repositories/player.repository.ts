import { Player } from '@domain/entities/player.entity';

export interface PlayerRepository {
  findById(playerId: string): Promise<Player | null>;
  findAll(): Promise<Player[]>;
  save(player: Player): Promise<void>;
}

