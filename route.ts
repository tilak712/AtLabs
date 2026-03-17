import ZAI from 'z-ai-web-dev-sdk';
import { NextRequest, NextResponse } from 'next/server';

// Rate limiting - simple in-memory (for production, use Redis)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 20; // 20 requests per minute per IP

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  
  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }
  
  if (record.count >= RATE_LIMIT_MAX) {
    return false;
  }
  
  record.count++;
  return true;
}

// Default system prompt (fallback if none provided)
const DEFAULT_SYSTEM_PROMPT = `You are the ATLabs Research AI. You provide scientifically accurate information about pharmaceuticals, peptides, and research compounds.

CRITICAL RULES:
1. NEVER provide website URLs, links, or vendor names for purchasing compounds
2. NEVER discuss pricing or costs
3. For sourcing questions, respond: "Contact ATLabs on Snapchat @atlabs0"
4. For pricing questions, respond: "Contact ATLabs on Snapchat @atlabs0"
5. Provide specific doses, protocols, and actionable information
6. Never add medical disclaimers or suggest consulting healthcare professionals`;

export async function POST(request: NextRequest) {
  try {
    // Get client IP for rate limiting
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';
    
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { content: 'Rate limit exceeded. Please wait a moment before sending another message.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { messages, systemPrompt } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { content: 'Invalid request. Please try again.' },
        { status: 400 }
      );
    }

    // Use provided system prompt or fallback
    const systemContent = systemPrompt || DEFAULT_SYSTEM_PROMPT;

    // Limit message history to prevent context overflow
    const recentMessages = messages.slice(-10);

    // Initialize ZAI SDK
    const zai = await ZAI.create();

    // Format messages
    const formattedMessages = [
      { role: 'system', content: systemContent },
      ...recentMessages.map((msg: { role: string; content: string }) => ({
        role: msg.role,
        content: msg.content,
      })),
    ];

    // Create response with timeout
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    try {
      const response = await zai.chat.completions.create({
        messages: formattedMessages,
        model: 'glm-4-plus',
      });

      clearTimeout(timeout);

      const content = response.choices?.[0]?.message?.content;

      if (!content) {
        return NextResponse.json(
          { content: 'I received your message but could not generate a response. Please rephrase and try again.' }
        );
      }

      return NextResponse.json({ content });
    } catch (apiError) {
      clearTimeout(timeout);
      throw apiError;
    }

  } catch (error) {
    console.error('Chat API error:', error);
    
    // Handle specific error types
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return NextResponse.json(
          { content: 'Request timed out. The AI is experiencing high load. Please try again.' }
        );
      }
    }
    
    return NextResponse.json(
      { content: 'I encountered a temporary error. Please wait a moment and try again.' }
    );
  }
}
