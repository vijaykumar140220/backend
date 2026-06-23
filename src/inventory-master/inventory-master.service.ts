import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InventoryMaster } from './inventory-master.schema';

@Injectable()
export class InventoryMasterService {
  constructor(
    @InjectModel(InventoryMaster.name)
    private inventoryMasterModel: Model<InventoryMaster>,
  ) {}

  private normalizeRecord(record: any) {
    return {
      serialNumber: String(record.serialNumber || '').trim().toUpperCase(),
      itemName: String(record.itemName || '').trim(),
      category: String(record.category || '').trim(),
      invoiceNumber: String(record.invoiceNumber || '').trim(),
      purchaseDate: String(record.purchaseDate || '').trim(),
      purchasePrice: Number(record.purchasePrice),
      vendor: String(record.vendor || '').trim(),
      warranty: String(record.warranty || '').trim(),
    };
  }

  private validateRecord(record: any) {
    const missingFields = Object.entries(record)
      .filter(([, value]) => value === '' || value === null || value === undefined)
      .map(([field]) => field);

    if (missingFields.length > 0) {
      throw new BadRequestException(
        `Missing required fields: ${missingFields.join(', ')}`,
      );
    }

    if (!Number.isFinite(record.purchasePrice) || record.purchasePrice <= 0) {
      throw new BadRequestException('Purchase price must be a valid number');
    }
  }

  private async ensureSerialIsUnique(serialNumber: string, excludeId?: string) {
    const query: any = { serialNumber };
    if (excludeId) query._id = { $ne: excludeId };

    const existing = await this.inventoryMasterModel.findOne(query);
    if (existing) {
      throw new ConflictException(
        `Serial number ${serialNumber} already exists`,
      );
    }
  }

  async create(body: any) {
    const record = this.normalizeRecord(body);
    this.validateRecord(record);
    await this.ensureSerialIsUnique(record.serialNumber);

    return this.inventoryMasterModel.create(record);
  }

  async bulkCreate(body: any[]) {
    if (!Array.isArray(body) || body.length === 0) {
      throw new BadRequestException('No inventory master records received');
    }

    const records = body.map((record) => this.normalizeRecord(record));
    records.forEach((record) => this.validateRecord(record));

    const uploadedSerials = records.map((record) => record.serialNumber);
    const duplicateInFile = uploadedSerials.find(
      (serial, index) => uploadedSerials.indexOf(serial) !== index,
    );
    if (duplicateInFile) {
      throw new ConflictException(
        `Serial number ${duplicateInFile} is duplicated in the Excel file`,
      );
    }

    const existing = await this.inventoryMasterModel.find({
      serialNumber: { $in: uploadedSerials },
    });
    if (existing.length > 0) {
      throw new ConflictException(
        `Serial number ${existing[0].serialNumber} already exists`,
      );
    }

    return this.inventoryMasterModel.insertMany(records, { ordered: true });
  }

  async findAll() {
    return this.inventoryMasterModel.find().sort({ serialNumber: 1 });
  }

  async update(id: string, body: any) {
    const record = this.normalizeRecord(body);
    this.validateRecord(record);
    await this.ensureSerialIsUnique(record.serialNumber, id);

    const updated = await this.inventoryMasterModel.findByIdAndUpdate(
      id,
      record,
      { new: true },
    );

    if (!updated) throw new NotFoundException('Inventory master record not found');
    return updated;
  }

  async delete(id: string) {
    const deleted = await this.inventoryMasterModel.findByIdAndDelete(id);
    if (!deleted) throw new NotFoundException('Inventory master record not found');
    return deleted;
  }
}
