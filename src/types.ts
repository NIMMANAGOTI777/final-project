export interface User {
  id: string;
  email: string;
  role: 'teacher' | 'student' | 'parent';
}

export interface Student {
  id: string;
  name: string;
  roll_number: string;
  admission_number: string;
  class: string;
  section: string;
  father_name: string;
  mobile: string;
  caste?: string;
  pen_number?: string;
}

export interface Subject {
  id: string;
  subject_name: string;
}

export interface Mark {
  id: string;
  student_id: string;
  subject_id: string;
  fa1: number;
  fa2: number;
  fa3: number;
  fa4: number;
  sa1: number;
  sa2: number;
  total: number;
  percentage: number;
  grade: string;
}

export interface PublishedResult {
  id: string;
  student_id: string;
  published: boolean;
  created_at: string;
}

export interface RecentActivity {
  id: string;
  type: 'student_added' | 'marks_updated' | 'results_published' | 'results_unpublished';
  description: string;
  timestamp: string;
}
