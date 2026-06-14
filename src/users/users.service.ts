import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) {}

    create(data: any) {
        const user = this.prisma.user.create({ data });
        return user;
    }

    findAll() {
        return this.prisma.user.findMany({
            select: { id: true, email: true, nom: true, prenom: true, createdAt: true },
        });
    }

    findOne(id: number) {
        return this.prisma.user.findUnique({
            where: { id },
            select: { id: true, email: true, nom: true, prenom: true, createdAt: true },
        });
    }

    findByEmail(email: string) {
        return this.prisma.user.findUnique({ where: { email } });
    }

    update(id: number, data: any) {
        return this.prisma.user.update({ where: { id }, data });
    }

    remove(id: number) {
        return this.prisma.user.delete({ where: { id } });
    }
}