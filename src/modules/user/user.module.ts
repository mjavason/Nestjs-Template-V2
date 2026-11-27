import { FileModule } from '@/modules/file/file.module';
import { RoleController } from '@/modules/user/controllers/role.controller';
import { UserController } from '@/modules/user/controllers/user.controller';
import { RoleService } from '@/modules/user/services/role.service';
import { UserService } from '@/modules/user/services/user.service';
import { RoleSchema } from '@common/models/user/role.schema';
import { UserSchema } from '@common/models/user/user.schema';
import { SCHEMA_KEYS } from '@configs/constants/constants';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserAdminController } from './controllers/user-admin.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SCHEMA_KEYS.USER, schema: UserSchema },
      { name: SCHEMA_KEYS.ROLE, schema: RoleSchema },
    ]),
    FileModule,
  ],
  controllers: [UserController, UserAdminController, RoleController],
  providers: [UserService, RoleService],
  exports: [UserService, RoleService],
})
export class UserModule {}
