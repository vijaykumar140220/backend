import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
} from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() body: any) {
    return this.authService.register(body);
  }

  @Post('login')
  login(@Body() body: any) {
    return this.authService.login(body);
  }

  @Get('users')
  getUsers() {
    return this.authService.getUsers();
  }

  @Get('users/:id')
  getUserById(@Param('id') id: string) {
    return this.authService.getUserById(id);
  }

  @Put('users/:id/password')
  changePassword(@Param('id') id: string, @Body() body: any) {
    return this.authService.changePassword(id, body);
  }

  @Put('users/:id/admin-reset-password')
  adminResetPassword(@Param('id') id: string, @Body() body: any) {
    return this.authService.adminResetPassword(id, body);
  }

  @Put('users/:id')
  updateUser(@Param('id') id: string, @Body() body: any) {
    return this.authService.updateUser(id, body);
  }

  @Delete('users/:id')
  deleteUser(@Param('id') id: string) {
    return this.authService.deleteUser(id);
  }
}
