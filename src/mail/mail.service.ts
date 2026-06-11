import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
    private transporter: nodemailer.Transporter;

    constructor(private config: ConfigService) {
        this.transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: this.config.get<string>('GMAIL_USER'),
                pass: this.config.get<string>('GMAIL_APP_PASSWORD'),
            },
        });
    }

    async sendVerificationCode(to: string, code: string): Promise<void> {
        await this.transporter.sendMail({
            from: `"Family Save" <${this.config.get<string>('GMAIL_USER')}>`,
            to,
            subject: 'Kaody fanamarinana - Family Save',
            html: `
                <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
                    <h2 style="color: #1a1a1a;">Hamarino ny kaontinao</h2>
                    <p style="color: #555;">Ity ny kaody fanamarinana anao:</p>
                    <p style="font-size: 32px; font-weight: bold; letter-spacing: 10px; color: #2563eb;">
                        ${code}
                    </p>
                    <p style="color: #999; font-size: 13px;">
                        Mihantona afaka 15 minitra ity kaody ity. Aza zaraina amin'olona.
                    </p>
                </div>
            `,
        });
    }
}