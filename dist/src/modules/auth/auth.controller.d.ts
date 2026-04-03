import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<import("./dto/auth-response.dto").AuthResponseDto>;
    login(dto: LoginDto): Promise<import("./dto/auth-response.dto").AuthResponseDto>;
    refresh(dto: RefreshDto): Promise<import("./dto/auth-response.dto").RefreshResponseDto>;
    logout(dto: RefreshDto): Promise<void>;
}
