import { Injectable, ConflictException, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { RegisterUserDto } from './dto/register.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterUserDto) {
    try {
      const exists = await this.usersRepo.findOne({ where: { email: dto.email } });
      if (exists) throw new ConflictException('Email already in use');

      const hashed = await bcrypt.hash(dto.password, 10);
      const user = this.usersRepo.create({ name: dto.name, email: dto.email, password: hashed });
      const saved = await this.usersRepo.save(user);
      const { password, ...rest } = saved as any;
      return rest;
    } catch (err) {
      if (err instanceof ConflictException) throw err;
      throw new InternalServerErrorException('Failed to register user');
    }
  }

  async validateUser(email: string, pass: string) {
    try {
      const user = await this.usersRepo.findOne({ where: { email } });
      if (!user) return null;
      const isValid = await bcrypt.compare(pass, user.password);
      if (!isValid) return null;
      return user;
    } catch (err) {
      throw new InternalServerErrorException('Failed to validate user');
    }
  }

  async login(user: User) {
    try {
      const payload = { sub: user.id, email: user.email };
      return { access_token: this.jwtService.sign(payload) };
    } catch (err) {
      throw new InternalServerErrorException('Failed to login');
    }
  }
}