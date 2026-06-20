export const SUBJECTS_LIST = [
  { id: 'tel', name: 'Telugu' },
  { id: 'hin', name: 'Hindi' },
  { id: 'eng', name: 'English' },
  { id: 'mat', name: 'Mathematics' },
  { id: 'sci', name: 'Science' },
  { id: 'soc', name: 'Social Studies' }
];

// Normalized subject key mapper
export const SUBJECT_ID_MAP: Record<string, string> = {
  telugu: 'tel',
  hindi: 'hin',
  english: 'eng',
  mathematics: 'mat',
  maths: 'mat',
  math: 'mat',
  science: 'sci',
  social: 'soc',
  'social studies': 'soc',
};

// Max marks for each assessment type
export const MAX_MARKS = {
  fa1: 20,
  fa2: 20,
  fa3: 20,
  fa4: 20,
  sa1: 100,
  sa2: 100,
  subject_total: 280
};

export function calculateGrade(percentage: number): string {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B';
  if (percentage >= 60) return 'C';
  if (percentage >= 50) return 'D';
  return 'F';
}

export function calculateSubjectTotalAndGrade(marks: {
  fa1: number;
  fa2: number;
  fa3: number;
  fa4: number;
  sa1: number;
  sa2: number;
}) {
  const total = marks.fa1 + marks.fa2 + marks.fa3 + marks.fa4 + marks.sa1 + marks.sa2;
  const percentage = Math.round((total / MAX_MARKS.subject_total) * 100);
  const grade = calculateGrade(percentage);
  return { total, percentage, grade };
}
