import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { TransactionRegister } from './transaction-register.schema';

@Injectable()
export class TransactionRegisterService {
  constructor(
    @InjectModel(TransactionRegister.name)
    private transactionRegisterModel: Model<TransactionRegister>,
  ) {}

  private cleanText(value: any) {
    return String(value || '').replace(/\u200B/g, '').trim();
  }

  private normalizeRecord(record: any) {
    return {
      date: this.cleanText(record.date),
      boxSerialNumber: this.cleanText(record.boxSerialNumber).toUpperCase(),
      transactionType: this.cleanText(record.transactionType).toUpperCase(),
      fromName: this.cleanText(record.fromName),
      fromOffice: this.cleanText(record.fromOffice),
      fromLocation: this.cleanText(record.fromLocation),
      toName: this.cleanText(record.toName),
      toOffice: this.cleanText(record.toOffice),
      toLocation: this.cleanText(record.toLocation),
      boxStatus: this.cleanText(record.boxStatus).toUpperCase(),
      natureOfFault: this.cleanText(record.natureOfFault),
      remarks: this.cleanText(record.remarks),
    };
  }

  async create(body: any) {
    const record = this.normalizeRecord(body);
    return this.transactionRegisterModel.create(record);
  }

  async bulkCreate(body: any[]) {
    if (!Array.isArray(body) || body.length === 0) {
      throw new BadRequestException('No transaction register records received');
    }

    const records = body.map((record) => this.normalizeRecord(record));

    return this.transactionRegisterModel.insertMany(records, { ordered: true });
  }

  async findAll() {
    return this.transactionRegisterModel.find().sort({
      date: -1,
      boxSerialNumber: 1,
      createdAt: -1,
    });
  }

  async findLiveStatus() {
    return this.transactionRegisterModel.aggregate([
      {
        $addFields: {
          serialKey: {
            $toUpper: {
              $trim: {
                input: {
                  $convert: {
                    input: '$boxSerialNumber',
                    to: 'string',
                    onError: '',
                    onNull: '',
                  },
                },
              },
            },
          },
          parsedDate: {
            $convert: {
              input: '$date',
              to: 'date',
              onError: null,
              onNull: null,
            },
          },
        },
      },
      {
        $match: {
          serialKey: { $ne: '' },
        },
      },
      {
        $sort: {
          serialKey: 1,
          parsedDate: -1,
          updatedAt: -1,
          createdAt: -1,
        },
      },
      {
        $group: {
          _id: '$serialKey',
          latest: { $first: '$$ROOT' },
        },
      },
      {
        $project: {
          _id: '$latest._id',
          serialNumber: '$latest.boxSerialNumber',
          lastUpdated: '$latest.date',
          currentCity: '$latest.toLocation',
          location: '$latest.toOffice',
          currentStatus: '$latest.boxStatus',
          transactionType: '$latest.transactionType',
          fromName: '$latest.fromName',
          fromOffice: '$latest.fromOffice',
          fromLocation: '$latest.fromLocation',
          toName: '$latest.toName',
          toOffice: '$latest.toOffice',
          toLocation: '$latest.toLocation',
          natureOfFault: '$latest.natureOfFault',
          remarks: '$latest.remarks',
          createdAt: '$latest.createdAt',
          updatedAt: '$latest.updatedAt',
        },
      },
      {
        $sort: {
          serialNumber: 1,
        },
      },
    ]);
  }

  async getDashboardSummary() {
    const records = await this.findLiveStatus();
    const normalize = (value: any) => this.cleanText(value).toUpperCase();
    const hasText = (value: any, text: string) =>
      normalize(value).includes(text);

    const status = {
      serviceable: 0,
      unserviceable: 0,
      tampered: 0,
      policeCustody: 0,
      notTraced: 0,
    };
    const breakdown = {
      cdacStockServiceable: 0,
      cdacStockUnserviceable: 0,
      cdacOnLoan: 0,
      eduquityServiceable: 0,
      eduquityUnserviceable: 0,
      eduquityTampered: 0,
      eduquityPoliceCustody: 0,
      aheesaUnserviceable: 0,
      examCentre: 0,
      flashingHub: 0,
      notTraced: 0,
      unclassified: 0,
    };

    records.forEach((record: any) => {
      const boxStatus = normalize(record.currentStatus);
      const office = normalize(record.toOffice || record.location);
      const location = normalize(record.toLocation || record.currentCity);
      const transactionType = normalize(record.transactionType);
      const isServiceable = boxStatus === 'SERVICEABLE';
      const isUnserviceable =
        boxStatus === 'UN-SERVICEABLE' || boxStatus === 'UNSERVICEABLE';
      const isTampered = boxStatus === 'TAMPERED' || boxStatus === 'TEMPERED';
      const isPoliceCustody = hasText(boxStatus, 'POLICE CUSTODY');
      const isNotTraced =
        hasText(boxStatus, 'NOT TRACED') || hasText(boxStatus, 'NOT-TRACED');

      if (isServiceable) status.serviceable += 1;
      else if (isUnserviceable) status.unserviceable += 1;
      else if (isTampered) status.tampered += 1;
      else if (isPoliceCustody) status.policeCustody += 1;
      else if (isNotTraced) status.notTraced += 1;

      let classified = true;
      if (isNotTraced) breakdown.notTraced += 1;
      else if (hasText(office, 'FLASHING HUB')) breakdown.flashingHub += 1;
      else if (hasText(office, 'EXAM CENTRE')) breakdown.examCentre += 1;
      else if (hasText(office, 'AHEESA') && isUnserviceable) {
        breakdown.aheesaUnserviceable += 1;
      } else if (hasText(office, 'EDUQUITY')) {
        if (isServiceable) breakdown.eduquityServiceable += 1;
        else if (isUnserviceable) breakdown.eduquityUnserviceable += 1;
        else if (isTampered) breakdown.eduquityTampered += 1;
        else if (isPoliceCustody) breakdown.eduquityPoliceCustody += 1;
        else classified = false;
      } else if (
        hasText(office, 'CDAC') ||
        hasText(office, 'C-DAC') ||
        hasText(location, 'CDAC') ||
        hasText(location, 'C-DAC') ||
        hasText(office, 'STOCK') ||
        hasText(location, 'STOCK') ||
        hasText(office, 'LOAN') ||
        hasText(location, 'LOAN')
      ) {
        const isOnLoan =
          hasText(transactionType, 'ON LOAN') ||
          hasText(office, 'LOAN') ||
          hasText(location, 'LOAN');
        if (isOnLoan) breakdown.cdacOnLoan += 1;
        else if (isServiceable) breakdown.cdacStockServiceable += 1;
        else if (isUnserviceable) breakdown.cdacStockUnserviceable += 1;
        else classified = false;
      } else {
        classified = false;
      }

      if (!classified) breakdown.unclassified += 1;
    });

    return {
      totalAssets: records.length,
      status,
      breakdown,
      generatedAt: new Date().toISOString(),
    };
  }

  async update(id: string, body: any) {
    const record = this.normalizeRecord(body);

    const updated = await this.transactionRegisterModel.findByIdAndUpdate(
      id,
      record,
      { new: true },
    );

    if (!updated) throw new NotFoundException('Transaction record not found');
    return updated;
  }

  async delete(id: string) {
    const deleted = await this.transactionRegisterModel.findByIdAndDelete(id);
    if (!deleted) throw new NotFoundException('Transaction record not found');
    return deleted;
  }
}
