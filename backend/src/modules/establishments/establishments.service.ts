import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Establishment } from '../../entities/establishment.entity';
import { CreateEstablishmentDto, UpdateEstablishmentDto } from './dto';

@Injectable()
export class EstablishmentsService {
  constructor(
    @InjectRepository(Establishment)
    private establishmentRepository: Repository<Establishment>,
  ) {}

  async create(userId: string, createDto: CreateEstablishmentDto) {
    const existingSlug = await this.establishmentRepository.findOne({
      where: { slug: createDto.slug },
    });

    if (existingSlug) {
      throw new ConflictException('Este slug já está em uso');
    }

    const establishment = this.establishmentRepository.create({
      ...createDto,
      ownerId: userId,
    });

    return this.establishmentRepository.save(establishment);
  }

  async findAll(userId: string) {
    return this.establishmentRepository.find({
      where: { ownerId: userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string) {
    const establishment = await this.establishmentRepository.findOne({
      where: { id },
      relations: ['categories', 'categories.products'],
    });

    if (!establishment) {
      throw new NotFoundException('Estabelecimento não encontrado');
    }

    if (establishment.ownerId !== userId) {
      throw new ForbiddenException('Você não tem permissão para acessar este estabelecimento');
    }

    return establishment;
  }

  async findBySlug(slug: string) {
    const establishment = await this.establishmentRepository.findOne({
      where: { slug, isActive: true },
      relations: ['categories', 'categories.products'],
    });

    if (!establishment) {
      throw new NotFoundException('Estabelecimento não encontrado');
    }

    establishment.categories = establishment.categories
      .filter((cat) => cat.isActive)
      .map((cat) => ({
        ...cat,
        products: cat.products.filter((prod) => prod.isActive && prod.isAvailable),
      }));

    return establishment;
  }

  async update(
    id: string,
    userId: string,
    updateDto: UpdateEstablishmentDto,
  ) {
    const establishment = await this.findOne(id, userId);

    if (updateDto.slug && updateDto.slug !== establishment.slug) {
      const existingSlug = await this.establishmentRepository.findOne({
        where: { slug: updateDto.slug },
      });

      if (existingSlug) {
        throw new ConflictException('Este slug já está em uso');
      }
    }

    Object.assign(establishment, updateDto);
    return this.establishmentRepository.save(establishment);
  }

  async remove(id: string, userId: string) {
    const establishment = await this.findOne(id, userId);
    await this.establishmentRepository.remove(establishment);
    return { message: 'Estabelecimento removido com sucesso' };
  }
}

