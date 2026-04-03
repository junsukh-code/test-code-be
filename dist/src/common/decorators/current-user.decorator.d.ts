import { User } from '../../modules/users/entities/user.entity';
export interface RequestWithUser extends Request {
    user: User;
}
export declare const CurrentUser: (...dataOrPipes: unknown[]) => ParameterDecorator;
