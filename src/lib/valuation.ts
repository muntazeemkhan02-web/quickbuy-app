import { ConditionAnswers } from '@/types';

export function calculateBuybackPrice(basePrice: number, answers: ConditionAnswers): number {
  let price = basePrice;

  // Screen Condition
  // Perfect: 100%, Minor: 90%, Cracked: 70%
  if (answers.screen === 'scratches') {
    price *= 0.90;
  } else if (answers.screen === 'cracked') {
    price *= 0.70;
  }

  // Body Condition
  // Like new: 100%, Dents: 90%, Damaged: 80%
  if (answers.body === 'dents') {
    price *= 0.90;
  } else if (answers.body === 'damaged') {
    price *= 0.80;
  }

  // Battery Health
  // Above 80%: 100%, 60-80%: 95%, Below 60%: 85%
  if (answers.battery === '60_80') {
    price *= 0.95;
  } else if (answers.battery === 'below_60') {
    price *= 0.85;
  }

  // Accessories
  // Yes: 100%, No: -500 INR
  if (!answers.accessories) {
    price -= 500;
  }

  // Functional Issues (Not explicitly mentioned in the lead's pivot message, 
  // but kept as a safety buffer from original requirements)
  if (answers.functional_issues) {
    price *= 0.80;
  }

  return Math.max(0, Math.floor(price));
}
