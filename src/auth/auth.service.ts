import {
    Injectable,
    BadRequestException,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { MailService } from '../mail/mail.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import * as bcrypt from 'bcrypt';


type DbUser = {
    id: number;
    email: string;
    password: string;
    nom: string;
    prenom: string;
    numero: string;
    date_naissance: string;
    isVerified: boolean;
    verifyCode: string | null;
    codeExpiresAt: Date | null;
    lastCodeSentAt: Date | null;
    createdAt: Date;
};

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private mailService: MailService,
        private jwtService: JwtService,
    ) {}

    private generateCode(): string {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    // ──────────────────────────────────────────────
    // INSCRIPTION
    // ──────────────────────────────────────────────
    async register(dto: CreateUserDto) {
        // 1. Email déjà utilisé ?
        const existing = await this.usersService.findByEmail(dto.email);
        if (existing) {
            throw new BadRequestException('Cet email est déjà utilisé');
        }

        const hashedPassword = await bcrypt.hash(dto.password, 10);
        const code = this.generateCode();
        const hashedCode = await bcrypt.hash(code, 10);
        const codeExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

        const user = await this.usersService.create({
            ...dto,
            password: hashedPassword,
            verifyCode: hashedCode,
            codeExpiresAt,
            lastCodeSentAt: new Date(),
            isVerified: false,
        });

        await this.mailService.sendVerificationCode(user.email, code);

        return {
            message: 'Code de vérification envoyé par email',
            data: { email: user.email },
        };
    }

    // ──────────────────────────────────────────────
    // VÉRIFICATION DU CODE
    // ──────────────────────────────────────────────
    async verifyCode(email: string, code: string) {
        const user = (await this.usersService.findByEmail(email)) as DbUser | null;
        if (!user) {
            throw new BadRequestException('Utilisateur introuvable');
        }

        if (user.isVerified) {
            throw new BadRequestException('Compte déjà vérifié');
        }

        if (!user.codeExpiresAt || user.codeExpiresAt < new Date()) {
            throw new BadRequestException('Code expiré, demande un nouveau code');
        }

        if (!user.verifyCode) {
            throw new BadRequestException('Aucun code en attente');
        }

        const isCodeValid = await bcrypt.compare(code, user.verifyCode);
        if (!isCodeValid) {
            throw new BadRequestException('Code incorrect');
        }

        await this.usersService.update(user.id, {
            isVerified: true,
            verifyCode: null,
            codeExpiresAt: null,
        });

        return { message: 'Compte vérifié avec succès' };
    }

    // ──────────────────────────────────────────────
    // RENVOYER UN NOUVEAU CODE
    // ──────────────────────────────────────────────
    async resendCode(email: string) {
        const user = (await this.usersService.findByEmail(email)) as DbUser | null;
        if (!user) {
            throw new BadRequestException('Utilisateur introuvable');
        }

        if (user.isVerified) {
            throw new BadRequestException('Compte déjà vérifié');
        }

        if (user.lastCodeSentAt) {
            const secondsSince =
                (Date.now() - user.lastCodeSentAt.getTime()) / 1000;
            if (secondsSince < 60) {
                const wait = Math.ceil(60 - secondsSince);
                throw new BadRequestException(
                    `Attends ${wait} secondes avant de redemander un code`,
                );
            }
        }

        const code = this.generateCode();
        const hashedCode = await bcrypt.hash(code, 10);
        const codeExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

        await this.usersService.update(user.id, {
            verifyCode: hashedCode,
            codeExpiresAt,
            lastCodeSentAt: new Date(),
        });

        await this.mailService.sendVerificationCode(user.email, code);

        return { message: 'Nouveau code envoyé' };
    }

    async login(email: string, password: string) {
        const user = (await this.usersService.findByEmail(email)) as DbUser | null;
        if (!user) throw new UnauthorizedException('Email ou mot de passe incorrect');

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) throw new UnauthorizedException('Email ou mot de passe incorrect');

        if (!user.isVerified) throw new UnauthorizedException('Vérifie ton email avant de te connecter');

        const payload = { sub: user.id, email: user.email };
        const access_token = await this.jwtService.signAsync(payload);

        const { password: _, verifyCode: __, codeExpiresAt: ___, lastCodeSentAt: ____, ...safeUser } = user;

        return {
            message: 'Connexion réussie',
            data: safeUser,
            access_token, 
        }
    }
}