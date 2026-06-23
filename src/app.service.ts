import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Auth } from './auth/auth.schema';
import { InventoryMaster } from './inventory-master/inventory-master.schema';
import { TransactionRegister } from './transaction-register/transaction-register.schema';

@Injectable()
export class AppService {
  constructor(
    @InjectModel('User') private readonly userModel: Model<any>,
    @InjectModel(Auth.name) private readonly authModel: Model<Auth>,
    @InjectModel(InventoryMaster.name)
    private readonly inventoryMasterModel: Model<InventoryMaster>,
    @InjectModel(TransactionRegister.name)
    private readonly transactionRegisterModel: Model<TransactionRegister>,
  ) {}

  getHello(): string {
    return 'Hello World!';
  }

  async getAllMongoData() {
    const [
      users,
      authUsers,
      inventoryMaster,
      transactionRegister,
      liveStatus,
    ] = await Promise.all([
      this.userModel.find().sort({ date: 1 }).lean(),
      this.authModel.find().select('-password').sort({ name: 1 }).lean(),
      this.inventoryMasterModel.find().sort({ serialNumber: 1 }).lean(),
      this.transactionRegisterModel
        .find()
        .sort({ date: -1, boxSerialNumber: 1, createdAt: -1 })
        .lean(),
      this.getLiveStatus(),
    ]);

    return {
      counts: {
        users: users.length,
        authUsers: authUsers.length,
        inventoryMaster: inventoryMaster.length,
        transactionRegister: transactionRegister.length,
        liveStatus: liveStatus.length,
      },
      users,
      authUsers,
      inventoryMaster,
      transactionRegister,
      liveStatus,
    };
  }

  private async getLiveStatus() {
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
}
