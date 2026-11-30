import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from '../auth.service.js';
import { PublicUser } from '../../users/user.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      headers: { authorization?: string };
      user?: PublicUser;
    }>();
    const authorization = request.headers.authorization;

    if (!authorization) {
      throw new UnauthorizedException('Missing Authorization header');
    }

    const match = /^Bearer\s+(\S+)$/.exec(authorization);
    if (!match) {
      throw new UnauthorizedException(
        'Authorization header must use the Bearer scheme',
      );
    }

    request.user = this.authService.authenticate(match[1]);
    return true;
  }
}
