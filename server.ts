import app from './app';
import { prisma } from './prisma.service'; // Use the singleton prisma client
import bcrypt from 'bcryptjs';
import { Plan, Role } from '@prisma/client'; // Import Plan and Role enums

const PORT = process.env.PORT || 3000;

async function seedAdmin() {
  const adminEmail = 'admin@example.com';
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('Admin123!', 12);
    await prisma.user.create({
      data: {
        email: adminEmail,
        password_hash: hashedPassword,
        name: 'System Admin',
        role: Role.ADMIN, // Use the Role enum
        plan: Plan.PREMIUM // Assign a default plan for the admin
      }
    });
    console.log('✅ Default admin user created.');
  }
}

async function start() {
  await seedAdmin();
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}/api/v1`);
  });
}

start().catch(err => console.error(err));