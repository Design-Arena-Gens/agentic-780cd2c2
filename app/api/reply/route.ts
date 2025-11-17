import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { from, subject, body } = await request.json();

    // Generate professional reply based on email content
    const reply = generateFormalReply(from, subject, body);

    return NextResponse.json({
      reply,
      status: 'success',
    });
  } catch (error) {
    console.error('Reply generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate reply' },
      { status: 500 }
    );
  }
}

function generateFormalReply(from: string, subject: string, body: string): string {
  const senderName = from.split('@')[0].split('.').map(
    word => word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');

  const lowerBody = body.toLowerCase();
  const lowerSubject = subject.toLowerCase();

  let reply = `Dear ${senderName},\n\n`;

  // Meeting request
  if (lowerSubject.includes('meeting') || lowerBody.includes('meeting')) {
    reply += `Thank you for your email regarding the meeting request. I appreciate you reaching out.\n\n`;
    reply += `I have reviewed my calendar and would be happy to discuss this further. Could you please provide a few time slots that work best for you? I will do my best to accommodate.\n\n`;
    reply += `I look forward to our conversation.\n\n`;
  }
  // Proposal or business opportunity
  else if (lowerSubject.includes('proposal') || lowerBody.includes('proposal') ||
           lowerSubject.includes('opportunity') || lowerBody.includes('opportunity')) {
    reply += `Thank you for sharing this proposal with me. I have carefully reviewed the details you provided.\n\n`;
    reply += `This looks interesting, and I would like to learn more. Could we schedule a brief call to discuss the specifics and next steps?\n\n`;
    reply += `Please let me know your availability, and I will coordinate accordingly.\n\n`;
  }
  // Invoice or payment
  else if (lowerSubject.includes('invoice') || lowerBody.includes('invoice') ||
           lowerSubject.includes('payment') || lowerBody.includes('payment')) {
    reply += `Thank you for sending the invoice. I have received it and will process it accordingly.\n\n`;
    reply += `If you need any additional information or documentation from my end, please don't hesitate to let me know.\n\n`;
    reply += `The payment will be processed within the agreed timeframe.\n\n`;
  }
  // Urgent or important matter
  else if (lowerSubject.includes('urgent') || lowerBody.includes('urgent') ||
           lowerSubject.includes('important') || lowerBody.includes('important')) {
    reply += `Thank you for bringing this matter to my attention.\n\n`;
    reply += `I understand the urgency and will prioritize this accordingly. I am currently reviewing the details and will provide a comprehensive response shortly.\n\n`;
    reply += `If you need immediate assistance, please feel free to reach out directly.\n\n`;
  }
  // Request for information
  else if (lowerSubject.includes('request') || lowerBody.includes('information') ||
           lowerBody.includes('could you') || lowerBody.includes('would you')) {
    reply += `Thank you for your inquiry. I appreciate you reaching out.\n\n`;
    reply += `I will gather the requested information and get back to you within 24-48 hours. If this timeline doesn't work for you, please let me know and I will do my best to expedite.\n\n`;
    reply += `Please don't hesitate to reach out if you need anything else in the meantime.\n\n`;
  }
  // Default professional response
  else {
    reply += `Thank you for your email. I have received your message and wanted to acknowledge it promptly.\n\n`;
    reply += `I will review the details carefully and provide you with a detailed response shortly. Your message is important to me, and I want to ensure I address all your points thoroughly.\n\n`;
    reply += `I appreciate your patience and look forward to continuing our conversation.\n\n`;
  }

  reply += `Best regards,\n`;
  reply += `[Your Name]\n`;
  reply += `\n---\n`;
  reply += `This is an automated response. A more detailed reply may follow.`;

  return reply;
}
