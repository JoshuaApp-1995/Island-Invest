import { prisma } from './prisma.service';

export class ContentService {
  static async getAll() {
    return prisma.siteContent.findMany();
  }

  static async upsert(key: string, value: any) {
    return prisma.siteContent.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  static async getByKey(key: string) {
    return prisma.siteContent.findUnique({ where: { key } });
  }
}