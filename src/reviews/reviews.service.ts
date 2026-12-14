import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Review } from './schemas/review.schema';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name)
    private reviewModel: Model<Review>,
  ) {}

  create(productId: string, dto: CreateReviewDto, userId: number) {
    const review = new this.reviewModel({
      productId: new Types.ObjectId(productId),
      userId,
      rating: dto.rating,
      comment: dto.comment || '',
    });
    return review.save();
  }

  findByProduct(productId: string) {
    return this.reviewModel.find({ productId: new Types.ObjectId(productId) });
  }

  // AGGREGATE — средний рейтинг + количество отзывов
  async getStats(productId: string) {
    const result = await this.reviewModel.aggregate([
      { $match: { productId: new Types.ObjectId(productId) } },
      {
        $group: {
          _id: '$productId',
          avgRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
        },
      },
    ]);
    if (result.length === 0) {
      return { productId, avgRating: 0, totalReviews: 0 };
    }
    return {
      productId,
      avgRating: Math.round(result[0].avgRating * 100) / 100,
      totalReviews: result[0].totalReviews,
    };
  }
}