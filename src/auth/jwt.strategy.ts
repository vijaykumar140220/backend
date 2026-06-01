import { Injectable } from '@nestjs/common';

import { PassportStrategy } from '@nestjs/passport';

import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      // GET TOKEN FROM HEADER
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),

      // CHECK TOKEN EXPIRATION
      ignoreExpiration: false,

      // JWT SECRET KEY
      secretOrKey: process.env.ACCESS_TOKEN_SECRET as string,
    });
  }

  // ATTACH USER DATA TO req.user
  async validate(payload: any) {
    return {
      id: payload.id,
      email: payload.email,
    };
  }
}