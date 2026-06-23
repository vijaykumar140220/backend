import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { TransactionRegisterService } from './transaction-register.service';

@Controller(['transaction-register', 'transaction-history'])
export class TransactionRegisterController {
  constructor(
    private readonly transactionRegisterService: TransactionRegisterService,
  ) {}

  @Post('bulk')
  bulkCreate(@Body() body: any[]) {
    return this.transactionRegisterService.bulkCreate(body);
  }

  @Post()
  create(@Body() body: any) {
    return this.transactionRegisterService.create(body);
  }

  @Get()
  findAll() {
    return this.transactionRegisterService.findAll();
  }

  @Get('live-status')
  findLiveStatus() {
    return this.transactionRegisterService.findLiveStatus();
  }

  @Get('dashboard-summary')
  getDashboardSummary() {
    return this.transactionRegisterService.getDashboardSummary();
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.transactionRegisterService.update(id, body);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.transactionRegisterService.delete(id);
  }
}
