import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { WorkspacesService } from './workspaces.service';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { WorkspaceRole } from './entities/workspace-membership.entity';

@Controller({ path: 'workspaces', version: '1' })
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) {}

  @Post()
  createWorkspace(@Body() dto: CreateWorkspaceDto, @CurrentUser() user: User) {
    return this.workspacesService.createWorkspace(dto, user);
  }

  @Get()
  listWorkspaces(@CurrentUser() user: User) {
    return this.workspacesService.listWorkspaces(user);
  }

  @Get(':id')
  getWorkspace(@Param('id') id: string, @CurrentUser() user: User) {
    return this.workspacesService.getWorkspace(BigInt(id), user);
  }

  @Patch(':id')
  updateWorkspace(
    @Param('id') id: string,
    @Body() dto: UpdateWorkspaceDto,
    @CurrentUser() user: User,
  ) {
    return this.workspacesService.updateWorkspace(BigInt(id), dto, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteWorkspace(@Param('id') id: string, @CurrentUser() user: User) {
    return this.workspacesService.deleteWorkspace(BigInt(id), user);
  }

  @Get(':id/members')
  getMembers(@Param('id') id: string, @CurrentUser() user: User) {
    return this.workspacesService.getMembers(BigInt(id), user);
  }

  @Post(':id/members')
  addMember(
    @Param('id') id: string,
    @Body() body: { userId: string; role?: WorkspaceRole },
    @CurrentUser() user: User,
  ) {
    return this.workspacesService.addMember(
      BigInt(id),
      BigInt(body.userId),
      body.role ?? WorkspaceRole.MEMBER,
      user,
    );
  }

  @Patch(':id/members/:userId/role')
  updateMemberRole(
    @Param('id') id: string,
    @Param('userId') userId: string,
    @Body() body: { role: WorkspaceRole },
    @CurrentUser() user: User,
  ) {
    return this.workspacesService.updateMemberRole(BigInt(id), BigInt(userId), body.role, user);
  }

  @Delete(':id/members/:userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeMember(
    @Param('id') id: string,
    @Param('userId') userId: string,
    @CurrentUser() user: User,
  ) {
    return this.workspacesService.removeMember(BigInt(id), BigInt(userId), user);
  }
}
