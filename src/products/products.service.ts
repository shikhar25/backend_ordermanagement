import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { RedisService } from '../common/redis.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private repo: Repository<Product>,
    private redis: RedisService,
  ) {}

  private productsCacheKey = 'products:all';

  async create(dto: CreateProductDto) {
    try {
      const p = this.repo.create(dto as any);
      const saved = await this.repo.save(p);
      await this.invalidateCache();
      return saved;
    } catch (err) {
      throw new InternalServerErrorException('Failed to create product');
    }
  }

  async findAll() {
    try {
      const client = this.redis.getClient();
      const cached = await client.get(this.productsCacheKey);
      if (cached) return JSON.parse(cached);

      const data = await this.repo.find();
      await client.set(this.productsCacheKey, JSON.stringify(data), 'EX', 60);
      return data;
    } catch (err) {
      throw new InternalServerErrorException('Failed to fetch products');
    }
  }

  async findOne(id: number) {
    try {
      const p = await this.repo.findOne({ where: { id } });
      if (!p) throw new NotFoundException('Product not found');
      return p;
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Failed to get product');
    }
  }

  async update(id: number, dto: UpdateProductDto) {
    try {
      const p = await this.findOne(id);
      Object.assign(p, dto as any);
      const saved = await this.repo.save(p);
      await this.invalidateCache();
      return saved;
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Failed to update product');
    }
  }

  async remove(id: number) {
    try {
      const p = await this.findOne(id);
      await this.repo.remove(p);
      await this.invalidateCache();
      return { deleted: true };
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Failed to delete product');
    }
  }

  private async invalidateCache() {
    const client = this.redis.getClient();
    await client.del(this.productsCacheKey);
  }
}