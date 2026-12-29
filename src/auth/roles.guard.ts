import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Leest @Roles(...) van de methode én van de hele controller.
    const vereisteRollen = this.reflector.getAllAndOverride<string[] | undefined>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!vereisteRollen || vereisteRollen.length === 0) {
      return true; // geen @Roles: elke ingelogde gebruiker mag erbij
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user; // gezet door JwtStrategy.validate()

    if (!user || !vereisteRollen.includes(user.rol)) {
      throw new ForbiddenException('Je hebt geen toegang tot deze actie');
    }
    return true;
  }
}