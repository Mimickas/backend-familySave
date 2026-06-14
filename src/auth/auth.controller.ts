import { Controller, Post, Body, Res, Get, UseGuards, Req } from '@nestjs/common'; 
import { AuthService } from './auth.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import type { Response, Request } from 'express'; 
import { JwtAuthGuard } from './jwt-auth.guard';

interface AuthRequest extends Request {
    user: {
        id: number
        email: string
        nom: string
        prenom: string
        isVerified: boolean
        createdAt: Date
    }
}

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}

    @Post('register')
    register(@Body() dto: CreateUserDto) {
        return this.authService.register(dto);
    }

    @Post('verify')
    verify(@Body() body: { email: string; code: string }) {
        return this.authService.verifyCode(body.email, body.code);
    }

    @Post('resend')
    resend(@Body() body: { email: string }) {
        return this.authService.resendCode(body.email);
    }

    @Post('login')
    async login(
        @Body() body: { email: string; password: string },
        @Res({ passthrough: true }) res: Response
    ) {
        const { access_token, ...rest } = await this.authService.login(body.email, body.password)

        res.cookie('token', access_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        })

        return rest
    }

    @Get('me')
    @UseGuards(JwtAuthGuard) 
    async me(@Req() req: AuthRequest) { 
        const { password, verifyCode, codeExpiresAt, lastCodeSentAt, ...safeUser } = req.user as any
        return { message: 'Utilisateur connecté', data: safeUser }
    }
}