import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { from, subject, body } = await request.json();

    // Simulate AI classification logic
    const lowerSubject = subject.toLowerCase();
    const lowerBody = body.toLowerCase();
    const lowerFrom = from.toLowerCase();

    // Marketing email indicators
    const marketingKeywords = [
      'unsubscribe', 'sale', 'discount', 'offer', 'deal', 'promotion',
      'newsletter', 'marketing', 'subscribe', 'exclusive', 'limited time',
      'click here', 'buy now', 'shop now', 'free shipping', '% off',
      'promo code', 'coupon', 'savings', 'clearance'
    ];

    // Formal email indicators
    const formalKeywords = [
      'meeting', 'schedule', 'request', 'proposal', 'contract', 'agreement',
      'invoice', 'payment', 'urgent', 'important', 'deadline', 'professional',
      'business', 'collaboration', 'partnership', 'opportunity', 'conference',
      'appointment', 'regards', 'sincerely', 'dear', 'attention required'
    ];

    const isMarketing = marketingKeywords.some(
      keyword => lowerSubject.includes(keyword) || lowerBody.includes(keyword) || lowerFrom.includes('marketing') || lowerFrom.includes('newsletter')
    );

    const isFormal = !isMarketing && (
      formalKeywords.some(keyword => lowerSubject.includes(keyword) || lowerBody.includes(keyword)) ||
      /\b(dear|sincerely|regards|best regards|respectfully)\b/i.test(body) ||
      /\b(mr\.|mrs\.|ms\.|dr\.)\b/i.test(body)
    );

    return NextResponse.json({
      isMarketing,
      isFormal,
      confidence: isMarketing || isFormal ? 0.85 : 0.5,
    });
  } catch (error) {
    console.error('Classification error:', error);
    return NextResponse.json(
      { error: 'Failed to classify email' },
      { status: 500 }
    );
  }
}
