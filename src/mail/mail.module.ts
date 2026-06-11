import { Module } from '@nestjs/common';
import { MailService } from './mail.service';

@Module({
    providers: [MailService],
    exports: [MailService], // pour qu'AuthModule puisse l'utiliser
})
export class MailModule {}