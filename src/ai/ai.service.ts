import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';

@Injectable()
export class AiService {
  private openai: OpenAI | null = null;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey && apiKey !== 'sk-mock-openai-api-key-key-value-for-backend-only') {
      this.openai = new OpenAI({ apiKey });
    }
  }

  // Helper function implementing strict timeout
  private async runWithTimeout<T>(promise: Promise<T>, timeoutMs = 5000): Promise<T> {
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('AI Request Timeout')), timeoutMs)
    );
    return Promise.race([promise, timeout]);
  }

  async generateQuizQuestions(policyText: string, count = 3) {
    const fallbackQuestions = [
      {
        id: 'manual-fallback-q1',
        type: 'multiple-choice',
        text: 'Under compliance policy regulations, when is sharing credentials with peers allowed?',
        options: ['Never allowed under security protocols', 'Allowed with verbal approval', 'Allowed during high workload', 'Allowed for team leads'],
        correctAnswer: 'Never allowed under security protocols',
      },
      {
        id: 'manual-fallback-q2',
        type: 'short-answer',
        text: 'Briefly define the purpose of multi-factor authentication (MFA) in data protection.',
        options: [],
        correctAnswer: 'To provide secondary layer of account access validation',
      },
    ];

    if (!this.openai) {
      console.warn('[AI Service] OpenAI not initialized. Returning manual blank template fallback.');
      return fallbackQuestions;
    }

    const prompt = `
      You are an expert compliance auditor. Analyze the following corporate policy text:
      "${policyText}"

      Generate exactly ${count} quiz questions. The quiz must contain a mix of multiple-choice and short-answer questions.
      You must respond with raw JSON ONLY. No markdown wrapping, no \`\`\`json codeblock formatting.

      The JSON must look exactly like this:
      [
        {
          "id": "q1",
          "type": "multiple-choice",
          "text": "Question text here?",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctAnswer": "Option A"
        },
        {
          "id": "q2",
          "type": "short-answer",
          "text": "Question text here?",
          "options": [],
          "correctAnswer": "Expected short answer keyword/phrase"
        }
      ]
    `;

    try {
      const response = await this.runWithTimeout(
        this.openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.1,
        })
      );

      const content = response.choices[0]?.message?.content || '';
      return JSON.parse(this.cleanJsonContent(content));
    } catch (err) {
      console.error('[AI Service] generateQuizQuestions failed or timed out. Degraded to fallback template:', err);
      return fallbackQuestions;
    }
  }

  async generateLearningPath(role: string, completedCourses: string[] = []) {
    const fallbackPath = [
      { id: 'soc2', title: 'SOC2 Cybersecurity & Data Protection Compliance', reason: 'Mandatory standard compliance for all developers', mandatory: true },
      { id: 'anti-bribery', title: 'Anti-Bribery & Corruption Conduct Policy', reason: 'Core ethical compliance rule', mandatory: true },
      { id: 'hipaa', title: 'HIPAA Information Security & Privacy Regulations', reason: 'Privacy standard requirements', mandatory: false },
    ];

    if (!this.openai) {
      return fallbackPath;
    }

    const prompt = `
      Create a compliance training learning path for a corporate user with the role of: "${role}".
      They have already completed the following courses: ${completedCourses.join(', ') || 'None'}.

      Respond with raw JSON ONLY. No markdown wrapping.
      Schema:
      [
        {
          "id": "course-id",
          "title": "Course Title",
          "reason": "Why this course matches their role gap",
          "mandatory": true
        }
      ]
    `;

    try {
      const response = await this.runWithTimeout(
        this.openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.2,
        })
      );
      const content = response.choices[0]?.message?.content || '';
      return JSON.parse(this.cleanJsonContent(content));
    } catch (err) {
      console.error('[AI Service] generateLearningPath failed. Returning default path:', err);
      return fallbackPath;
    }
  }

  async analyzeSkillGaps(userId: string) {
    const fallbackGaps = [
      { skill: 'SOC2 Security Controls', category: 'Security', gapScore: 40, priority: 'High', recommendation: 'SOC2 Compliance Course' },
      { skill: 'Ethical Workplace Conduct', category: 'Compliance', gapScore: 20, priority: 'Low', recommendation: 'Anti-Bribery Course' },
      { skill: 'Sensitive Health Data Privacy', category: 'Privacy', gapScore: 30, priority: 'Medium', recommendation: 'HIPAA Regulations Course' },
    ];

    if (!this.openai) {
      return fallbackGaps;
    }

    const prompt = `
      Analyze skills compliance gap for user ID "${userId}". Compare their standard profile to security metrics.
      Respond with raw JSON ONLY. No markdown wrapping.
      Schema:
      [
        {
          "skill": "Skill Name",
          "category": "Category",
          "gapScore": 75,
          "priority": "High",
          "recommendation": "Recommended course"
        }
      ]
    `;

    try {
      const response = await this.runWithTimeout(
        this.openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.2,
        })
      );
      const content = response.choices[0]?.message?.content || '';
      return JSON.parse(this.cleanJsonContent(content));
    } catch (err) {
      console.error('[AI Service] analyzeSkillGaps failed. Returning static gaps list:', err);
      return fallbackGaps;
    }
  }

  private cleanJsonContent(content: string): string {
    let cleaned = content.trim();
    if (cleaned.startsWith('```json')) {
      cleaned = cleaned.replace(/^```json/, '').replace(/```$/, '');
    } else if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```/, '').replace(/```$/, '');
    }
    return cleaned.trim();
  }
}
