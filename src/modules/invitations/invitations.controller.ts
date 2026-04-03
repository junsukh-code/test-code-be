import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { InvitationsService } from './invitations.service';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@Controller({ path: 'invitations', version: '1' })
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  @Post()
  createInvitation(@Body() dto: CreateInvitationDto, @CurrentUser() user: User) {
    return this.invitationsService.createInvitation(BigInt(dto.workspaceId), dto.email, user);
  }

  @Get('mine')
  listMyInvitations(@CurrentUser() user: User) {
    return this.invitationsService.listMyInvitations(user);
  }

  @Get('workspace/:workspaceId')
  listWorkspaceInvitations(@Param('workspaceId') workspaceId: string, @CurrentUser() user: User) {
    return this.invitationsService.listWorkspaceInvitations(BigInt(workspaceId), user);
  }

  @Post(':id/accept')
  @HttpCode(HttpStatus.OK)
  acceptInvitation(@Param('id') id: string, @CurrentUser() user: User) {
    return this.invitationsService.acceptInvitation(BigInt(id), user);
  }

  @Post(':id/decline')
  @HttpCode(HttpStatus.OK)
  declineInvitation(@Param('id') id: string, @CurrentUser() user: User) {
    return this.invitationsService.declineInvitation(BigInt(id), user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  revokeInvitation(@Param('id') id: string, @CurrentUser() user: User) {
    return this.invitationsService.revokeInvitation(BigInt(id), user);
  }
}
