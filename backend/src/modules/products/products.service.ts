import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../../entities/product.entity';
import { Category } from '../../entities/category.entity';
import { CreateProductDto, UpdateProductDto } from './dto';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    private uploadService: UploadService,
  ) {}

  async create(userId: string, createDto: CreateProductDto) {
    const category = await this.categoryRepository.findOne({
      where: { id: createDto.categoryId },
      relations: ['establishment'],
    });

    if (!category) {
      throw new NotFoundException('Categoria não encontrada');
    }

    if (category.establishment.ownerId !== userId) {
      throw new ForbiddenException('Sem permissão para este produto');
    }

    const product = this.productRepository.create(createDto);
    return this.productRepository.save(product);
  }

  async findAll(categoryId: string, userId: string) {
    const category = await this.categoryRepository.findOne({
      where: { id: categoryId },
      relations: ['establishment'],
    });

    if (!category) {
      throw new NotFoundException('Categoria não encontrada');
    }

    if (category.establishment.ownerId !== userId) {
      throw new ForbiddenException('Sem permissão para este produto');
    }

    return this.productRepository.find({
      where: { categoryId },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string, userId: string) {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['category', 'category.establishment'],
    });

    if (!product) {
      throw new NotFoundException('Produto não encontrado');
    }

    if (product.category.establishment.ownerId !== userId) {
      throw new ForbiddenException('Sem permissão para este produto');
    }

    return product;
  }

  async update(id: string, userId: string, updateDto: UpdateProductDto) {
    const product = await this.findOne(id, userId);

    if (updateDto.categoryId && updateDto.categoryId !== product.categoryId) {
      const newCategory = await this.categoryRepository.findOne({
        where: { id: updateDto.categoryId },
        relations: ['establishment'],
      });

      if (!newCategory) {
        throw new NotFoundException('Nova categoria não encontrada');
      }

      if (newCategory.establishment.ownerId !== userId) {
        throw new ForbiddenException('Sem permissão para este produto');
      }
    }

    Object.assign(product, updateDto);
    return this.productRepository.save(product);
  }

  async remove(id: string, userId: string) {
    const product = await this.findOne(id, userId);

    if (product.image) {
      const filename = product.image.split('/').pop();
      if (filename) {
        this.uploadService.deleteFile(filename);
      }
    }

    await this.productRepository.remove(product);
    return { message: 'Produto removido com sucesso' };
  }
}

