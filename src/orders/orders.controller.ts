import { Controller, Post, Body, UseGuards, Req, Get, Param, ParseIntPipe, Patch, InternalServerErrorException } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('orders')
@Controller('api/orders')
export class OrdersController {
  constructor(private svc: OrdersService) {}

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post()
  async place(@Req() req: any, @Body() dto: CreateOrderDto) {
    try {
      const userId = req.user.userId;
      return await this.svc.placeOrder(userId, dto);
    } catch (err) {
      throw err;
    }
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get()
  async list(@Req() req: any) {
    try {
      return await this.svc.listUserOrders(req.user.userId);
    } catch (err) {
      throw err;
    }
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get(':id')
  async get(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    try {
      return await this.svc.getOrder(req.user.userId, id);
    } catch (err) {
      throw err;
    }
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Patch(':id/cancel')
  async cancel(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    try {
      return await this.svc.cancelOrder(req.user.userId, id);
    } catch (err) {
      throw err;
    }
  }
}
