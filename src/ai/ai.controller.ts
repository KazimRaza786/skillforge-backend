import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { QuizRequestDto, PathRequestDto, GapRequestDto } from './dto/ai-requests.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('AI Operations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private aiService: AiService) {}

  @Post('generate-quiz')
  @ApiOperation({ summary: 'Generate compliance quiz questions from policy text (Proxy)' })
  @ApiResponse({ status: 200, description: 'List of drafted quiz questions resolved' })
  async generateQuiz(@Body() quizRequestDto: QuizRequestDto) {
    return this.aiService.generateQuizQuestions(
      quizRequestDto.policyText,
      quizRequestDto.count
    );
  }

  @Post('learning-path')
  @ApiOperation({ summary: 'Recommend learning path courses based on role & gaps (Proxy)' })
  @ApiResponse({ status: 200, description: 'Optimal learning sequence returned' })
  async learningPath(@Body() pathRequestDto: PathRequestDto) {
    return this.aiService.generateLearningPath(
      pathRequestDto.role,
      pathRequestDto.completedCourses
    );
  }

  @Post('skill-gap')
  @ApiOperation({ summary: 'Analyze skills and priority levels for direct reports (Proxy)' })
  @ApiResponse({ status: 200, description: 'Gaps audit report returned' })
  async skillGap(@Body() gapRequestDto: GapRequestDto) {
    return this.aiService.analyzeSkillGaps(gapRequestDto.userId);
  }
}
