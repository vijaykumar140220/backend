import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { InventoryMasterService } from './inventory-master.service';

@Controller('inventory-master')
export class InventoryMasterController {
  constructor(private readonly inventoryMasterService: InventoryMasterService) {}

  @Post('bulk')
  bulkCreate(@Body() body: any[]) {
    return this.inventoryMasterService.bulkCreate(body);
  }

  @Post()
  create(@Body() body: any) {
    return this.inventoryMasterService.create(body);
  }

  @Get()
  findAll() {
    return this.inventoryMasterService.findAll();
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.inventoryMasterService.update(id, body);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.inventoryMasterService.delete(id);
  }
}
