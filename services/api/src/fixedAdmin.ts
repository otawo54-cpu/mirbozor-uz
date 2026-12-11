import { User } from './models/User.js';

export const ADMIN_LOGIN = 'admin';
export const ADMIN_EMAIL = 'admin@mirbozor.invalid';

export async function provisionFixedAdmin(passwordHash: string | undefined) {
  if (!passwordHash) return;
  if (!/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(passwordHash)) {
    throw new Error('MIRBOZOR_ADMIN_PASSWORD_HASH bcrypt formatida bo‘lishi kerak.');
  }
  const user = await User.findOne({ email: ADMIN_EMAIL }).select('+passwordHash');
  if (user && user.role !== 'admin') {
    throw new Error('Admin uchun ajratilgan hisob manzili boshqa rolga tegishli.');
  }
  if (!user) {
    await User.create({ name: 'Administrator', email: ADMIN_EMAIL, role: 'admin', passwordHash });
  } else if (user.passwordHash !== passwordHash) {
    await User.updateOne({ _id: user._id, role: 'admin' }, { $set: { passwordHash } });
  }
}
