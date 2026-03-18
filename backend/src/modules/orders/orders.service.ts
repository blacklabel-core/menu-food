import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from '../../entities/order.entity';
import { OrderItem } from '../../entities/order-item.entity';
import { Establishment } from '../../entities/establishment.entity';
import { Product } from '../../entities/product.entity';
import { CreateOrderDto, UpdateOrderStatusDto } from './dto';
import { OrdersGateway } from './orders.gateway';

const VALID_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PENDING]: [OrderStatus.ACCEPTED, OrderStatus.CANCELLED],
  [OrderStatus.ACCEPTED]: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
  [OrderStatus.PREPARING]: [OrderStatus.READY, OrderStatus.CANCELLED],
  [OrderStatus.READY]: [OrderStatus.DELIVERED, OrderStatus.CANCELLED],
  [OrderStatus.DELIVERED]: [],
  [OrderStatus.CANCELLED]: [],
};

const DEFAULT_PAGE_SIZE = 50;

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Establishment)
    private establishmentRepository: Repository<Establishment>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    private ordersGateway: OrdersGateway,
  ) {}

  async create(createDto: CreateOrderDto) {
    const establishment = await this.establishmentRepository.findOne({
      where: { id: createDto.establishmentId },
    });

    if (!establishment) {
      throw new NotFoundException('Estabelecimento não encontrado');
    }

    if (!establishment.acceptingOrders || !establishment.isActive) {
      throw new ForbiddenException(
        'Estabelecimento não está aceitando pedidos no momento',
      );
    }

    let total = 0;
    const items: OrderItem[] = [];

    for (const item of createDto.items) {
      const product = await this.productRepository.findOne({
        where: {
          name: item.productName,
          category: { establishmentId: createDto.establishmentId },
        },
        relations: ['category'],
      });

      if (!product) {
        throw new BadRequestException(
          `Produto "${item.productName}" não encontrado`,
        );
      }

      if (!product.isActive || !product.isAvailable) {
        throw new BadRequestException(
          `Produto "${item.productName}" não está disponível`,
        );
      }

      const subtotal = product.price * item.quantity;
      total += subtotal;

      items.push(
        this.orderItemRepository.create({
          productName: item.productName,
          productPrice: product.price,
          quantity: item.quantity,
          subtotal,
          productImage: item.productImage,
        }),
      );
    }

    const order = this.orderRepository.create({
      establishmentId: createDto.establishmentId,
      customerName: createDto.customerName,
      customerPhone: createDto.customerPhone,
      customerAddress: createDto.customerAddress,
      paymentMethod: createDto.paymentMethod,
      notes: createDto.notes,
      total,
      items,
    });

    const savedOrder = await this.orderRepository.save(order);

    const fullOrder = await this.orderRepository.findOne({
      where: { id: savedOrder.id },
      relations: ['items', 'establishment'],
    });

    this.ordersGateway.notifyNewOrder(createDto.establishmentId, fullOrder);

    return fullOrder;
  }

  async findAll(establishmentId: string, userId: string, page = 1) {
    const establishment = await this.establishmentRepository.findOne({
      where: { id: establishmentId },
    });

    if (!establishment) {
      throw new NotFoundException('Estabelecimento não encontrado');
    }

    if (establishment.ownerId !== userId) {
      throw new ForbiddenException('Sem permissão para acessar estes pedidos');
    }

    return this.orderRepository.find({
      where: { establishmentId },
      relations: ['items'],
      order: { createdAt: 'DESC' },
      take: DEFAULT_PAGE_SIZE,
      skip: (page - 1) * DEFAULT_PAGE_SIZE,
    });
  }

  async findOne(id: string, userId: string) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['items', 'establishment'],
    });

    if (!order) {
      throw new NotFoundException('Pedido não encontrado');
    }

    if (order.establishment.ownerId !== userId) {
      throw new ForbiddenException('Sem permissão para acessar estes pedidos');
    }

    return order;
  }

  async updateStatus(
    id: string,
    userId: string,
    updateDto: UpdateOrderStatusDto,
  ) {
    const order = await this.findOne(id, userId);

    const allowedTransitions = VALID_STATUS_TRANSITIONS[order.status];
    if (!allowedTransitions.includes(updateDto.status)) {
      throw new BadRequestException(
        `Não é possível alterar o status de "${order.status}" para "${updateDto.status}"`,
      );
    }

    order.status = updateDto.status;
    const updatedOrder = await this.orderRepository.save(order);

    this.ordersGateway.notifyOrderStatusUpdate(
      order.establishmentId,
      updatedOrder,
    );

    return updatedOrder;
  }
}
