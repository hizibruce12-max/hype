import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PublicUser } from '../users/user.js';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { hashPassword, verifyPassword } from './password.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  register(registerDto: RegisterDto) {
    const username = registerDto.username.trim();
    const user = this.usersService.create(
      username,
      hashPassword(registerDto.password),
    );
    return this.issueToken(user);
  }

  login(loginDto: LoginDto) {
    const user = this.usersService.findByUsername(loginDto.username.trim());
    if (!user || !verifyPassword(loginDto.password, user.password)) {
      throw new UnauthorizedException('Invalid username or password');
    }

    return this.issueToken(user);
  }

  authenticate(token: string): PublicUser {
    try {
      const payload = this.jwtService.verify<{ sub: string }>(token);
      const user = this.usersService.findById(payload.sub);
      if (!user) {
        throw new UnauthorizedException('Invalid token');
      }
      return this.usersService.toPublic(user);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  private issueToken(user: { id: string; username: string }) {
    const accessToken = this.jwtService.sign(
      { sub: user.id, username: user.username },
      { expiresIn: '7d' },
    );
    const storedUser = this.usersService.findById(user.id);
    if (!storedUser) {
      throw new UnauthorizedException('Invalid token');
    }

    return {
      accessToken,
      user: this.usersService.toPublic(storedUser),
    };
  }
}
