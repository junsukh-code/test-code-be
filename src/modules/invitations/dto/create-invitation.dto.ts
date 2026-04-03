import { IsEmail, IsString } from 'class-validator';

export class CreateInvitationDto {
  @IsEmail()
  email!: string;

  @IsString()
  workspaceId!: string;
}
