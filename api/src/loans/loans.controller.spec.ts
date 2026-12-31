import { BadRequestException } from '@nestjs/common';
import { LoansController } from './loans.controller';

const id = '6b2cc66aeebef26a3bfbe63a';

describe('LoansController', () => {
  it('rejects a loan above the available limit', async () => {
    const model = {
      find: jest.fn().mockResolvedValue([{ balance: 900000 }]),
      create: jest.fn(),
    };
    const controller = new LoansController(model as any);
    const dto = { months: 36, turnover: 800000, amount: 200000 };

    await expect(
      controller.apply(dto, { user: { id, role: 'customer' } }),
    ).rejects.toThrow(BadRequestException);
    expect(model.create).not.toHaveBeenCalled();
  });

  it('marks a fully paid loan as repaid', async () => {
    const loan = { balance: 0, status: 'disbursed', save: jest.fn() };
    const model = { findOneAndUpdate: jest.fn().mockResolvedValue(loan) };
    const controller = new LoansController(model as any);

    await controller.repay(id, { amount: 1000 });

    expect(loan.status).toBe('repaid');
    expect(loan.save).toHaveBeenCalled();
  });

  it('rejects a repayment above the balance', async () => {
    const model = { findOneAndUpdate: jest.fn().mockResolvedValue(null) };
    const controller = new LoansController(model as any);

    await expect(controller.repay(id, { amount: 999999 })).rejects.toThrow(
      BadRequestException,
    );
  });
});
