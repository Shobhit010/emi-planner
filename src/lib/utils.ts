import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility for merging tailwind classes
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * EMI Calculation Formula
 * P * r * (1 + r)^n / ((1 + r)^n - 1)
 * P = Loan Amount
 * r = Monthly Interest Rate (Annual Rate / 12 / 100)
 * n = Tenure in months
 */
export function calculateEMI(principal: number, annualRate: number, tenureYears: number) {
  const monthlyRate = annualRate / 12 / 100;
  const numberOfMonths = tenureYears * 12;
  
  if (monthlyRate === 0) return principal / numberOfMonths;
  
  const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, numberOfMonths)) / 
              (Math.pow(1 + monthlyRate, numberOfMonths) - 1);
  
  return emi;
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
