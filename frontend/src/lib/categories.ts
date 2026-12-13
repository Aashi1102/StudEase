import {
  BookOpen,
  BriefcaseBusiness,
  CircleHelp,
  HandHeart,
  HeartPulse,
  House,
  type LucideIcon,
  Stethoscope,
  Wallet,
} from 'lucide-react';
import type { ConcernCategory } from '../types/api';

export interface CheckInCard {
  category: ConcernCategory;
  title: string;
  description: string;
  icon: LucideIcon;
}

export const CHECK_IN_CARDS: CheckInCard[] = [
  {
    category: 'ACADEMIC_STRESS',
    title: 'Academic pressure',
    description: 'Deadlines, exams, workload or falling behind.',
    icon: BookOpen,
  },
  {
    category: 'WELLBEING',
    title: 'Emotional wellbeing',
    description: 'Stress, low mood, anxiety or poor sleep.',
    icon: HeartPulse,
  },
  {
    category: 'FINANCIAL',
    title: 'Financial difficulties',
    description: 'Fees, scholarships, loans or daily costs.',
    icon: Wallet,
  },
  {
    category: 'ACCOMMODATION',
    title: 'Accommodation problems',
    description: 'Hostel, roommates, safety or housing.',
    icon: House,
  },
  {
    category: 'PERSONAL',
    title: 'Personal difficulties',
    description: 'Family, relationships, loss or identity.',
    icon: HandHeart,
  },
  {
    category: 'HEALTH',
    title: 'Health-related concerns',
    description: 'Physical health, care or adjustments.',
    icon: Stethoscope,
  },
  {
    category: 'CAREER',
    title: 'Career-related concerns',
    description: 'Placements, internships or interviews.',
    icon: BriefcaseBusiness,
  },
  {
    category: 'OTHER',
    title: 'Other concerns',
    description: 'Something else is on your mind.',
    icon: CircleHelp,
  },
];

export function categoryTitle(category: string): string {
  return CHECK_IN_CARDS.find((card) => card.category === category)?.title ?? 'Your concern';
}

export function categoryIcon(category: string): LucideIcon {
  return CHECK_IN_CARDS.find((card) => card.category === category)?.icon ?? CircleHelp;
}

export const INTENSITY_LABELS: Record<number, string> = {
  1: 'Manageable',
  2: 'Noticeable',
  3: 'Hard',
  4: 'Very hard',
  5: 'Overwhelming',
};
