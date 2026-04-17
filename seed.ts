import { prisma } from './prisma.service';
import * as bcrypt from 'bcryptjs';
import { Role, Plan } from '@prisma/client';

async function main() {
  console.log('🌱 Seeding database...');
  const password = await bcrypt.hash('Admin123!', 12);
  
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Super Admin',
      password_hash: password,
      role: Role.ADMIN,
      plan: Plan.PREMIUM,
    },
  });
  console.log('✅ Admin user created.');
}
main().catch(console.error);