import { RolesGuard } from './roles.guard';

const context = (role: string) =>
  ({
    getHandler: () => null,
    getClass: () => null,
    switchToHttp: () => ({ getRequest: () => ({ user: { role } }) }),
  }) as any;

const guard = (roles?: string[]) =>
  new RolesGuard({ getAllAndOverride: () => roles } as any);

describe('RolesGuard', () => {
  it('allows a route with no roles', () => {
    expect(guard().canActivate(context('customer'))).toBe(true);
  });

  it('allows the right role', () => {
    expect(guard(['admin']).canActivate(context('admin'))).toBe(true);
  });

  it('blocks the wrong role', () => {
    expect(guard(['admin']).canActivate(context('customer'))).toBe(false);
  });
});
