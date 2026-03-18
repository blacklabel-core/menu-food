import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../../entities/category.entity';
import { Establishment } from '../../entities/establishment.entity';
import { CreateCategoryDto, UpdateCategoryDto } from './dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(Establishment)
    private establishmentRepository: Repository<Establishment>,
  ) {}

  async create(userId: string, createDto: CreateCategoryDto) {
    const establishment = await this.establishmentRepository.findOne({
      where: { id: createDto.establishmentId },
    });

    if (!establishment) {
      throw new NotFoundException('Estabelecimento não encontrado');
    }

    if (establishment.ownerId !== userId) {
      throw new ForbiddenException('Sem permissão para esta categoria');
    }

    const category = this.categoryRepository.create(createDto);
    return this.categoryRepository.save(category);
  }

  async findAll(establishmentId: string, userId: string) {
    const establishment = await this.establishmentRepository.findOne({
      where: { id: establishmentId },
    });

    if (!establishment) {
      throw new NotFoundException('Estabelecimento não encontrado');
    }

    if (establishment.ownerId !== userId) {
      throw new ForbiddenException('Sem permissão para esta categoria');
    }

    return this.categoryRepository.find({
      where: { establishmentId },
      order: { order: 'ASC', name: 'ASC' },
      relations: ['products'],
    });
  }

  async findOne(id: string, userId: string) {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['establishment', 'products'],
    });

    if (!category) {
      throw new NotFoundException('Categoria não encontrada');
    }

    if (category.establishment.ownerId !== userId) {
      throw new ForbiddenException('Sem permissão para esta categoria');
    }

    return category;
  }

  async update(id: string, userId: string, updateDto: UpdateCategoryDto) {
    const category = await this.findOne(id, userId);
    Object.assign(category, updateDto);
    return this.categoryRepository.save(category);
  }

  async remove(id: string, userId: string) {
    const category = await this.findOne(id, userId);
    await this.categoryRepository.remove(category);
    return { message: 'Categoria removida com sucesso' };
  }
}

