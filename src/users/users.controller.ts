import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { log } from 'console';

@Controller('crud-operations')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Post('bulk')
  bulkCreate(@Body() body: any[]) {
    return this.usersService.bulkCreate(body);
  }

  @Post()
  create(@Body() body) {
    return this.usersService.create(body);
  }

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get('live-status')
  findLiveStatus() {
    return this.usersService.findLiveStatus();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body) {
    return this.usersService.update(id, body);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.usersService.delete(id);
  }
}
