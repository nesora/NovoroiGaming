import { Brand } from '../entities/brand.entity';

export interface BrandRepository {
  findById(brandId: string): Promise<Brand | null>;
  findAll(): Promise<Brand[]>;
  save(brand: Brand): Promise<void>;
}

