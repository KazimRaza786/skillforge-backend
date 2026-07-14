import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { QuizzesService } from './quizzes.service';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Quizzes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('quizzes')
export class QuizzesController {
  constructor(private quizzesService: QuizzesService) {}

  @Post('submit')
  @ApiOperation({ summary: 'Submit quiz answers for compliance evaluation' })
  @ApiResponse({ status: 200, description: 'Evaluation completed successfully' })
  @ApiResponse({ status: 404, description: 'Enrolment or quiz not found' })
  async submit(@Body() submitQuizDto: SubmitQuizDto, @Req() req: any) {
    return this.quizzesService.submitQuiz(req.user.id, submitQuizDto);
  }
}
