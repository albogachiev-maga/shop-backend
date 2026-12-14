import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './products/products.module';  // ← ДОБАВЬ
import { OrdersModule } from './orders/orders.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ReviewsModule } from './reviews/reviews.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'shop_user',
      password: 'mydb123',
      database: 'shop_db',
      autoLoadEntities: true,
      synchronize: true,
    }),    
    MongooseModule.forRoot('mongodb://localhost:27017/shop_reviews'),
    PassportModule,
    JwtModule.register({
      secret: 'super-secret-key-change-in-production',
      signOptions: { expiresIn: '1h' },
    }),
    AuthModule,
    ProductsModule,  // ← ДОБАВЬ
    OrdersModule,
    ReviewsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {} 