import { Brand } from '../../domain/entities/brand.entity';
import { BrandRepository } from '../../domain/repositories/brand.repository';

export class InMemoryBrandRepository implements BrandRepository {
  private brands: Map<string, Brand> = new Map();

  async findById(brandId: string): Promise<Brand | null> {
    return this.brands.get(brandId) || null;
  }

  async findAll(): Promise<Brand[]> {
    return Array.from(this.brands.values());
  }

  async save(brand: Brand): Promise<void> {
    this.brands.set(brand.id, brand);
  }
}

