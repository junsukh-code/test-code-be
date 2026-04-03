"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const core_2 = require("@mikro-orm/core");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const orm = app.get(core_2.MikroORM);
    const generator = orm.getSchemaGenerator();
    await generator.ensureDatabase();
    const sql = await generator.getUpdateSchemaSQL({ safe: false, wrap: false });
    if (sql.trim()) {
        const statements = sql.split(';').map(s => s.trim()).filter(s => s.length > 0);
        const connection = orm.em.getConnection();
        for (const stmt of statements) {
            try {
                await connection.execute(stmt);
            }
            catch {
            }
        }
    }
    app.enableVersioning({
        type: common_1.VersioningType.URI,
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
    }));
    app.enableCors({
        origin: '*',
        methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    });
    const port = process.env['PORT'] ?? 3000;
    await app.listen(port);
    console.log(`Application running on http://localhost:${port}`);
}
bootstrap().catch(console.error);
//# sourceMappingURL=main.js.map