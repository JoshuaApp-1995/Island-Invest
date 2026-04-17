import { prisma } from './prisma.service';
import { PropertyFilterDto } from './dto/property.dto';
import { CreateListingDto } from './create-listing.dto';
import { Plan, Property, Role } from '@prisma/client'; // Import Property and Role for type safety

export class PropertiesService {
  static async findAll(filter: PropertyFilterDto) {
    const { minPrice, maxPrice, location, type } = filter;
    return prisma.property.findMany({
      where: {
        location: location ? { contains: location, mode: 'insensitive' } : undefined,
        type: type,
        price: {
          gte: minPrice ? Number(minPrice) : undefined,
          lte: maxPrice ? Number(maxPrice) : undefined,
        },
      },
      orderBy: [
        { isFeatured: 'desc' },
        { createdAt: 'desc' }
      ],
      include: { user: { select: { name: true, email: true } } },
    });
  }

  static async findFeatured() {
    return prisma.property.findMany({ where: { isFeatured: true }, take: 6 });
  }

  static async findOne(id: string): Promise<Property> { // Explicitly type return
    return prisma.property.update({
      where: { id },
      data: { views: { increment: 1 } }
    }).catch((e) => { // Catch error and re-throw
      throw new Error('Property not found');
    });
  }

  static async create(dto: CreateListingDto, userId: string, plan: Plan) {
    // SaaS Logic: Enforce listing limits
    if (plan === Plan.FREE) {
      const count = await prisma.property.count({ where: { userId } });
      if (count >= 1) {
        throw new Error('Limit reached: Free users can only have 1 listing. Upgrade to Pro for unlimited listings!');
      }
    }

    return prisma.property.create({
      data: { ...dto, userId, images: [] },
    });
  }

  static async findMyProperties(userId: string): Promise<Property[]> { // Explicitly type return
    return prisma.property.findMany({ where: { userId } });
  }

  static async toggleFeatured(id: string, userId: string, role: Role, plan: Plan): Promise<Property> { // Explicitly type role and return
    const property = await prisma.property.findUnique({ where: { id } });
    if (!property) throw new Error('Property not found');
    
    // Only Admin or Premium users can feature their own listings
    if (role !== 'ADMIN' && (plan !== Plan.PREMIUM || property.userId !== userId)) {
      throw new Error('Forbidden: Only Premium users can feature their listings.');
    }

    return prisma.property.update({
      where: { id },
      data: { isFeatured: !property.isFeatured }
    });
  }

  static async remove(id: string, userId: string, role: Role): Promise<Property> { // Explicitly type role and return
    const property = await this.findOne(id);
    if (property.userId !== userId && role !== 'ADMIN') {
      throw new Error('Forbidden: Not your property');
    }
    return prisma.property.delete({ where: { id } });
  }
}