import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { RegisterUserDto } from './dto/register.dto';
import { LoginUserDto } from './dto/login.dto';

@ApiTags('users')
@Controller('api/users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Post('register')
  async register(@Body() dto: RegisterUserDto) {
    return this.usersService.register(dto);
  }

  @HttpCode(200)
  @Post('login')
  async login(@Body() dto: LoginUserDto) {
    const user = await this.usersService.validateUser(dto.email, dto.password);
    if (!user) return { error: 'Invalid credentials' };
    return this.usersService.login(user as any);
  }
}
