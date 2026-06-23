import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { TransactionRegister } from '../transaction-register/transaction-register.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel('User') private userModel: Model<any>,
    @InjectModel(TransactionRegister.name)
    private transactionRegisterModel: Model<TransactionRegister>,
  ) {}

  private formatData(data: any) {
    const fieldsToFormat = ['from', 'to', 'reason', 'serviceState', 'remarks'];

    fieldsToFormat.forEach((field) => {
      if (data[field] && typeof data[field] === 'string') {
        data[field] =
          data[field].charAt(0).toUpperCase() +
          data[field].slice(1).toLowerCase();
      }
    });
    return data;
  }

  async bulkCreate(users: any[]) {
    try {
      const formattedUsers = users.map((user) => this.formatData(user));
      return await this.userModel.insertMany(formattedUsers);
    } catch (error) {
      throw error;
    }
  }

  async create(user: any) {
    const formattedUser = this.formatData(user);
    const newUser = new this.userModel(formattedUser);
    return await newUser.save();
  }

  async findAll() {
    return await this.userModel.find().sort({ date: 1 });
  }

  async findLiveStatus() {
    const latestRecords = await this.transactionRegisterModel.aggregate([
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

    return latestRecords;
  }

  async findOne(id: string) {
    return await this.userModel.findById(id);
  }

  async update(id: string, user: any) {
    try {
      const formattedUser = this.formatData(user);
      const updated = await this.userModel.findByIdAndUpdate(
        id,
        formattedUser,
        {
          returnDocument: 'after',
        },
      );
      return updated;
    } catch (error) {
      throw error;
    }
  }

  async delete(id: string) {
    return await this.userModel.findByIdAndDelete(id);
  }
}
