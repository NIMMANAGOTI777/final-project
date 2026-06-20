import { createClient } from '@supabase/supabase-js';
import { Student, Mark, PublishedResult, RecentActivity } from '../types';

const SUPABASE_URL = (import.meta as any).env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = SUPABASE_URL !== '' && SUPABASE_ANON_KEY !== '';

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// Mock / LocalStorage database keys
const KEYS = {
  STUDENTS: 'sar_portal_students',
  MARKS: 'sar_portal_marks',
  PUBLISHED: 'sar_portal_published',
  ACTIVITIES: 'sar_portal_activities',
  TEACHERS: 'sar_portal_teachers'
};

// Seed data based on 8th, 9th, and 10th Class registers
const INITIAL_STUDENTS: Student[] = [
  // 8th Class (29 students)
  { id: 'st-8-1', name: 'B. Jyothika', roll_number: '1', admission_number: '3855', class: '8th Class', section: 'A', father_name: 'Suresh B.', mobile: '9876543201', caste: 'BC' },
  { id: 'st-8-2', name: 'D. Sri Laxmi', roll_number: '2', admission_number: '3856', class: '8th Class', section: 'A', father_name: 'Anand D.', mobile: '9876543202', caste: 'BC' },
  { id: 'st-8-3', name: 'B. Gowthami', roll_number: '3', admission_number: '3857', class: '8th Class', section: 'A', father_name: 'Madhusudan B.', mobile: '9876543203', caste: 'BC' },
  { id: 'st-8-4', name: 'Ch. Charitha', roll_number: '4', admission_number: '3859', class: '8th Class', section: 'A', father_name: 'Koteshwar Ch.', mobile: '9876543204', caste: 'BC' },
  { id: 'st-8-5', name: 'B. Yogitha', roll_number: '5', admission_number: '3862', class: '8th Class', section: 'A', father_name: 'Krishna B.', mobile: '9876543205', caste: 'SC' },
  { id: 'st-8-6', name: 'B. Nandini', roll_number: '6', admission_number: '3886', class: '8th Class', section: 'A', father_name: 'Mallesh B.', mobile: '9876543206', caste: 'BC' },
  { id: 'st-8-7', name: 'N. Anusha', roll_number: '7', admission_number: '3886', class: '8th Class', section: 'A', father_name: 'Narayana N.', mobile: '9876543207', caste: 'SC' },
  { id: 'st-8-8', name: 'K. Sravani', roll_number: '8', admission_number: '3962', class: '8th Class', section: 'A', father_name: 'Ramu K.', mobile: '9876543208', caste: 'SC' },
  { id: 'st-8-9', name: 'O. Vaishnavi', roll_number: '9', admission_number: '3894', class: '8th Class', section: 'A', father_name: 'Ravi O.', mobile: '9876543209', caste: 'SC' },
  { id: 'st-8-10', name: 'J. Shindy', roll_number: '10', admission_number: '3955', class: '8th Class', section: 'A', father_name: 'Satyanarayana J.', mobile: '9876543210', caste: 'BC' },
  { id: 'st-8-11', name: 'Shahiya', roll_number: '11', admission_number: '3965', class: '8th Class', section: 'A', father_name: 'Ibrahim S.', mobile: '9876543211', caste: 'BC' },
  { id: 'st-8-12', name: 'B. Vikas', roll_number: '12', admission_number: '3848', class: '8th Class', section: 'A', father_name: 'Govind B.', mobile: '9876543212', caste: 'BC' },
  { id: 'st-8-13', name: 'B. Abinav', roll_number: '13', admission_number: '3874', class: '8th Class', section: 'A', father_name: 'Ramesh B.', mobile: '9876543213', caste: 'SC' },
  { id: 'st-8-14', name: 'N. Sai Reddy', roll_number: '14', admission_number: '3877', class: '8th Class', section: 'A', father_name: 'Venkata Reddy N.', mobile: '9876543214', caste: 'OC' },
  { id: 'st-8-15', name: 'N. Pranith', roll_number: '15', admission_number: '3851', class: '8th Class', section: 'A', father_name: 'Shankar N.', mobile: '9876543215', caste: 'SC' },
  { id: 'st-8-16', name: 'B. Shiva', roll_number: '16', admission_number: '3853', class: '8th Class', section: 'A', father_name: 'Prabhakar B.', mobile: '9876543216', caste: 'BC' },
  { id: 'st-8-17', name: 'J. Charan Teja', roll_number: '17', admission_number: '3854', class: '8th Class', section: 'A', father_name: 'Bhaskar J.', mobile: '9876543217', caste: 'BC' },
  { id: 'st-8-18', name: 'M. Ishaab', roll_number: '18', admission_number: '3849', class: '8th Class', section: 'A', father_name: 'Rahim M.', mobile: '9876543218', caste: 'BC' },
  { id: 'st-8-19', name: 'G. Veneel', roll_number: '19', admission_number: '3887', class: '8th Class', section: 'A', father_name: 'Shekhar G.', mobile: '9876543219', caste: 'BC' },
  { id: 'st-8-20', name: 'P. Shashank', roll_number: '20', admission_number: '3875', class: '8th Class', section: 'A', father_name: 'Laxman P.', mobile: '9876543220', caste: 'BC' },
  { id: 'st-8-21', name: 'D. Varun Teja', roll_number: '21', admission_number: '3888', class: '8th Class', section: 'A', father_name: 'Raju D.', mobile: '9876543221', caste: 'SC' },
  { id: 'st-8-22', name: 'K. Lokesh', roll_number: '22', admission_number: '3932', class: '8th Class', section: 'A', father_name: 'Venkatesh K.', mobile: '9876543222', caste: 'BC' },
  { id: 'st-8-23', name: 'V. Karthik', roll_number: '23', admission_number: '3954', class: '8th Class', section: 'A', father_name: 'Srinivas V.', mobile: '9876543223', caste: 'BC' },
  { id: 'st-8-24', name: 'N. Vignesh', roll_number: '24', admission_number: '3956', class: '8th Class', section: 'A', father_name: 'Anji Reddy N.', mobile: '9876543224', caste: 'BC' },
  { id: 'st-8-25', name: 'M. Mahidher', roll_number: '25', admission_number: '3957', class: '8th Class', section: 'A', father_name: 'Satyanarayana M.', mobile: '9876543225', caste: 'BC' },
  { id: 'st-8-26', name: 'N. Piyush', roll_number: '26', admission_number: '3959', class: '8th Class', section: 'A', father_name: 'Mohan N.', mobile: '9876543226', caste: 'SC' },
  { id: 'st-8-27', name: 'A. Ganesh', roll_number: '27', admission_number: '3852', class: '8th Class', section: 'A', father_name: 'Rangaiah A.', mobile: '9876543227', caste: 'BC' },
  { id: 'st-8-28', name: 'M. Venkatesh', roll_number: '28', admission_number: '3858', class: '8th Class', section: 'A', father_name: 'Srinivas M.', mobile: '9876543228', caste: 'BC' },
  { id: 'st-8-29', name: 'A. Jaswanth', roll_number: '29', admission_number: '3888', class: '8th Class', section: 'A', father_name: 'Prasad A.', mobile: '9876543229', caste: 'BC' },

  // 9th Class (29 students)
  { id: 'st-9-1', name: 'ALLUTLA JASHWANTH', roll_number: '1', admission_number: '3888', class: '9th Class', section: 'A', father_name: 'Prasad A.', mobile: '9876543301', pen_number: '20043448231' },
  { id: 'st-9-2', name: 'ANDEM GANESH', roll_number: '2', admission_number: '3852', class: '9th Class', section: 'A', father_name: 'Rangaiah A.', mobile: '9876543302', pen_number: '20009510862' },
  { id: 'st-9-3', name: 'BANDI ABHINAV', roll_number: '3', admission_number: '3874', class: '9th Class', section: 'A', father_name: 'Ramesh B.', mobile: '9876543303', pen_number: '20035943704' },
  { id: 'st-9-4', name: 'BANTU GOUTHAMI', roll_number: '4', admission_number: '3857', class: '9th Class', section: 'A', father_name: 'Madhusudan B.', mobile: '9876543304', pen_number: '20284480027' },
  { id: 'st-9-5', name: 'BANTU JYOTHIKA', roll_number: '5', admission_number: '3855', class: '9th Class', section: 'A', father_name: 'Suresh B.', mobile: '9876543305', pen_number: '20066437383' },
  { id: 'st-9-6', name: 'BODDU NANDINI', roll_number: '6', admission_number: '3862', class: '9th Class', section: 'A', father_name: 'Mallesh B.', mobile: '9876543306', pen_number: '20286840073' },
  { id: 'st-9-7', name: 'BODDU SHIVA', roll_number: '7', admission_number: '3853', class: '9th Class', section: 'A', father_name: 'Prabhakar B.', mobile: '9876543307', pen_number: '20248214956' },
  { id: 'st-9-8', name: 'BODDU VIKAS', roll_number: '8', admission_number: '3848', class: '9th Class', section: 'A', father_name: 'Govind B.', mobile: '9876543308', pen_number: '20021149874' },
  { id: 'st-9-9', name: 'BOLKONDA YOGITHA', roll_number: '9', admission_number: '3859', class: '9th Class', section: 'A', father_name: 'Krishna B.', mobile: '9876543309', pen_number: '20005827141' },
  { id: 'st-9-10', name: 'CHITHALURI CHARITHA', roll_number: '10', admission_number: '3858', class: '9th Class', section: 'A', father_name: 'Koteshwar Ch.', mobile: '9876543310', pen_number: '20031236671' },
  { id: 'st-9-11', name: 'DASARI SRILAKSHMI', roll_number: '11', admission_number: '3856', class: '9th Class', section: 'A', father_name: 'Anand D.', mobile: '9876543311', pen_number: '20011214098' },
  { id: 'st-9-12', name: 'DASARI VAISHNAVI', roll_number: '12', admission_number: '3894', class: '9th Class', section: 'A', father_name: 'Ravi D.', mobile: '9876543312', pen_number: '20030624669' },
  { id: 'st-9-13', name: 'DASARI VARUN TEJ', roll_number: '13', admission_number: '3893', class: '9th Class', section: 'A', father_name: 'Raju D.', mobile: '9876543313', pen_number: '20200733559' },
  { id: 'st-9-14', name: 'GADDAMIDI VINEEL', roll_number: '14', admission_number: '3887', class: '9th Class', section: 'A', father_name: 'Shekhar G.', mobile: '9876543314', pen_number: '20030121162' },
  { id: 'st-9-15', name: 'JAKKALA SINDHU', roll_number: '15', admission_number: '3955', class: '9th Class', section: 'A', father_name: 'Satyanarayana J.', mobile: '9876543315', pen_number: '20661586021' },
  { id: 'st-9-16', name: 'JUJJURI CHARAN TEJA', roll_number: '16', admission_number: '3854', class: '9th Class', section: 'A', father_name: 'Bhaskar J.', mobile: '9876543316', pen_number: '20531158076' },
  { id: 'st-9-17', name: 'KOKA LOKESH', roll_number: '17', admission_number: '3932', class: '9th Class', section: 'A', father_name: 'Venkatesh K.', mobile: '9876543317', pen_number: '20267445366' },
  { id: 'st-9-18', name: 'KONDA SRAVANI', roll_number: '18', admission_number: '3962', class: '9th Class', section: 'A', father_name: 'Ramu K.', mobile: '9876543318', pen_number: '20624586182' },
  { id: 'st-9-19', name: 'MADASU VENKATESH', roll_number: '19', admission_number: '3958', class: '9th Class', section: 'A', father_name: 'Srinivas M.', mobile: '9876543319', pen_number: '20014304247' },
  { id: 'st-9-20', name: 'MALLEBOINA ISSAK', roll_number: '20', admission_number: '3849', class: '9th Class', section: 'A', father_name: 'Rahim M.', mobile: '9876543320', pen_number: '20014106936' },
  { id: 'st-9-21', name: 'MANDALA MAHIDHAR', roll_number: '21', admission_number: '3957', class: '9th Class', section: 'A', father_name: 'Satyanarayana M.', mobile: '9876543321', pen_number: '20032994519' },
  { id: 'st-9-22', name: 'NAKIREKANTI ANUSHA', roll_number: '22', admission_number: '3886', class: '9th Class', section: 'A', father_name: 'Narayana N.', mobile: '9876543322', pen_number: '20287847771' },
  { id: 'st-9-23', name: 'NAKIREKANTI PRANITH', roll_number: '23', admission_number: '3851', class: '9th Class', section: 'A', father_name: 'Shankar N.', mobile: '9876543323', pen_number: '20022664030' },
  { id: 'st-9-24', name: 'NAMIREDDY SAI REDDY', roll_number: '24', admission_number: '3877', class: '9th Class', section: 'A', father_name: 'Venkata Reddy N.', mobile: '9876543324', pen_number: '20215120374' },
  { id: 'st-9-25', name: 'NELLUTLA VIGNESH', roll_number: '25', admission_number: '3956', class: '9th Class', section: 'A', father_name: 'Anji Reddy N.', mobile: '9876543325', pen_number: '20402049366' },
  { id: 'st-9-26', name: 'PALLA SHESHANK', roll_number: '26', admission_number: '3875', class: '9th Class', section: 'A', father_name: 'Laxman P.', mobile: '9876543326', pen_number: '20173926776' },
  { id: 'st-9-27', name: 'SHAIK SHAHIN', roll_number: '27', admission_number: '3965', class: '9th Class', section: 'A', father_name: 'Ibrahim S.', mobile: '9876543327', pen_number: '20012250540' },
  { id: 'st-9-28', name: 'VALLOJU KARTHIK', roll_number: '28', admission_number: '3954', class: '9th Class', section: 'A', father_name: 'Srinivas V.', mobile: '9876543328', pen_number: '20071880822' },
  { id: 'st-9-29', name: 'NUKAPANGA RISHWIK', roll_number: '29', admission_number: '3959', class: '9th Class', section: 'A', father_name: 'Mohan N.', mobile: '9876543329', pen_number: '20091654514' },

  // 10th Class (22 students)
  { id: 'st-10-1', name: 'AVIRENDLA BINDHUSRI', roll_number: '1', admission_number: '3827', class: '10th Class', section: 'A', father_name: 'Venkateshwarlu A.', mobile: '9876543401', pen_number: '20341624129' },
  { id: 'st-10-2', name: 'AVIRENDLA MAHALAKSHMI', roll_number: '2', admission_number: '3826', class: '10th Class', section: 'A', father_name: 'Venkateshwarlu A.', mobile: '9876543402', pen_number: '20096736173' },
  { id: 'st-10-3', name: 'BANTU MAHALAXMI', roll_number: '3', admission_number: '3961', class: '10th Class', section: 'A', father_name: 'Narsaiah B.', mobile: '9876543403', pen_number: '20012282664' },
  { id: 'st-10-4', name: 'BANTU SHIRISHA', roll_number: '4', admission_number: '3825', class: '10th Class', section: 'A', father_name: 'Narsaiah B.', mobile: '9876543404', pen_number: '20082311105' },
  { id: 'st-10-5', name: 'CHITHALURI BHAVANA', roll_number: '5', admission_number: '3814', class: '10th Class', section: 'A', father_name: 'Koteshwar Ch.', mobile: '9876543405', pen_number: '20102979903' },
  { id: 'st-10-6', name: 'KATAM AKSHAYA', roll_number: '6', admission_number: '3933', class: '10th Class', section: 'A', father_name: 'Ramesh K.', mobile: '9876543406', pen_number: '20056002391' },
  { id: 'st-10-7', name: 'NAKKA NIHARIKA', roll_number: '7', admission_number: '3807', class: '10th Class', section: 'A', father_name: 'Mallesh N.', mobile: '9876543407', pen_number: '20531661379' },
  { id: 'st-10-8', name: 'NAMPALLY CHETHANA', roll_number: '8', admission_number: '3917', class: '10th Class', section: 'A', father_name: 'Srinivas N.', mobile: '9876543408', pen_number: '20316867564' },
  { id: 'st-10-9', name: 'PALLA POOJA', roll_number: '9', admission_number: '3821', class: '10th Class', section: 'A', father_name: 'Prabhakar P.', mobile: '9876543409', pen_number: '20004005510' },
  { id: 'st-10-10', name: 'PATHANI SIRI', roll_number: '10', admission_number: '3918', class: '10th Class', section: 'A', father_name: 'Ravi P.', mobile: '9876543410', pen_number: '20667127504' },
  { id: 'st-10-11', name: 'YALAGABOINA TEJASRI', roll_number: '11', admission_number: '3920', class: '10th Class', section: 'A', father_name: 'Anand Y.', mobile: '9876543411', pen_number: '20237083500' },
  { id: 'st-10-12', name: 'BANTU JASHWANTH', roll_number: '12', admission_number: '3816', class: '10th Class', section: 'A', father_name: 'Mallesh B.', mobile: '9876543412', pen_number: '20143271715' },
  { id: 'st-10-13', name: 'BANTU KARTHIK', roll_number: '13', admission_number: '3815', class: '10th Class', section: 'A', father_name: 'Mallesh B.', mobile: '9876543413', pen_number: '20039537121' },
  { id: 'st-10-14', name: 'BANTU RISHI', roll_number: '14', admission_number: '3880', class: '10th Class', section: 'A', father_name: 'Narsaiah B.', mobile: '9876543414', pen_number: '20006215044' },
  { id: 'st-10-15', name: 'BANTU SAIRAM', roll_number: '15', admission_number: '3818', class: '10th Class', section: 'A', father_name: 'Ramu B.', mobile: '9876543415', pen_number: '20207602801' },
  { id: 'st-10-16', name: 'BODDU SHIVA', roll_number: '16', admission_number: '3819', class: '10th Class', section: 'A', father_name: 'Govind B.', mobile: '9876543416', pen_number: '20009203847' },
  { id: 'st-10-17', name: 'BOMMAKANTI MANIKANTA', roll_number: '17', admission_number: '3805', class: '10th Class', section: 'A', father_name: 'Krishna B.', mobile: '9876543417', pen_number: '20920763703' },
  { id: 'st-10-18', name: 'KANDLAKUNTI RAMBABU', roll_number: '18', admission_number: '3916', class: '10th Class', section: 'A', father_name: 'Ramesh K.', mobile: '9876543418', pen_number: '20009698082' },
  { id: 'st-10-19', name: 'KOMMU LOKESH', roll_number: '19', admission_number: '3960', class: '10th Class', section: 'A', father_name: 'Laxman K.', mobile: '9876543419', pen_number: '20176486188' },
  { id: 'st-10-20', name: 'KURELLA SHIVAMANI NAGABHUSHANAM', roll_number: '20', admission_number: '3915', class: '10th Class', section: 'A', father_name: 'Shekhar K.', mobile: '9876543420', pen_number: '20521038904' },
  { id: 'st-10-21', name: 'MANDALA SAIKUMAR', roll_number: '21', admission_number: '3845', class: '10th Class', section: 'A', father_name: 'Satyanarayana M.', mobile: '9876543421', pen_number: '20007971283' },
  { id: 'st-10-22', name: 'PANDIRI NIKHIL', roll_number: '22', admission_number: '3804', class: '10th Class', section: 'A', father_name: 'Prasad P.', mobile: '9876543422', pen_number: '20119791746' }
];

const INITIAL_ACTIVITIES: RecentActivity[] = [
  { id: 'act-1', type: 'student_added', description: 'Student register seeded for 8th, 9th and 10th Classes', timestamp: new Date().toISOString() },
  { id: 'act-2', type: 'results_published', description: 'All classroom academic records set to published', timestamp: new Date().toISOString() }
];

export function initLocalStorageDB() {
  const SCHEMA_VERSION_KEY = 'sar_portal_schema_version_v11';
  const SCHEMA_VERSION = 'v12'; // incremented to force update

  if (localStorage.getItem(SCHEMA_VERSION_KEY) !== SCHEMA_VERSION) {
    localStorage.removeItem(KEYS.STUDENTS);
    localStorage.removeItem(KEYS.MARKS);
    localStorage.removeItem(KEYS.PUBLISHED);
    localStorage.removeItem(KEYS.ACTIVITIES);
    localStorage.setItem(SCHEMA_VERSION_KEY, SCHEMA_VERSION);
  }

  if (!localStorage.getItem(KEYS.STUDENTS)) {
    localStorage.setItem(KEYS.STUDENTS, JSON.stringify(INITIAL_STUDENTS));
  }

  if (!localStorage.getItem(KEYS.MARKS)) {
    const generatedMarks: Mark[] = [];
    const subjects = ['tel', 'hin', 'eng', 'mat', 'sci', 'soc'];

    INITIAL_STUDENTS.forEach((student) => {
      subjects.forEach((subjId) => {
        // Generate pseudo-random realistic marks (total 280 max)
        const hash = student.name.charCodeAt(0) + student.roll_number.charCodeAt(0) + subjId.charCodeAt(0);
        
        const fa1 = 12 + (hash % 9); // 12-20
        const fa2 = 12 + ((hash + 1) % 9);
        const fa3 = 12 + ((hash + 2) % 9);
        const fa4 = 12 + ((hash + 3) % 9);
        const sa1 = 60 + ((hash * 3) % 39); // 60-98
        const sa2 = 60 + ((hash * 7) % 39); // 60-98
        
        const total = fa1 + fa2 + fa3 + fa4 + sa1 + sa2;
        const possibleSum = 280;
        const percentage = Math.round((total / possibleSum) * 100);
        
        let grade = 'F';
        if (percentage >= 90) grade = 'A+';
        else if (percentage >= 80) grade = 'A';
        else if (percentage >= 70) grade = 'B';
        else if (percentage >= 60) grade = 'C';
        else if (percentage >= 50) grade = 'D';
        else if (percentage >= 35) grade = 'E';

        generatedMarks.push({
          id: `m-${student.id}-${subjId}`,
          student_id: student.id,
          subject_id: subjId,
          fa1,
          fa2,
          fa3,
          fa4,
          sa1,
          sa2,
          total,
          percentage,
          grade
        });
      });
    });

    localStorage.setItem(KEYS.MARKS, JSON.stringify(generatedMarks));
  }

  if (!localStorage.getItem(KEYS.PUBLISHED)) {
    const publishedList = INITIAL_STUDENTS.map(s => ({
      id: `pr-${s.id}`,
      student_id: s.id,
      published: true,
      created_at: new Date().toISOString()
    }));
    localStorage.setItem(KEYS.PUBLISHED, JSON.stringify(publishedList));
  }

  if (!localStorage.getItem(KEYS.ACTIVITIES)) {
    localStorage.setItem(KEYS.ACTIVITIES, JSON.stringify(INITIAL_ACTIVITIES));
  }
}

// Initialise DB
initLocalStorageDB();

// Dynamic Helper DB Functions
export const db = {
  // STUDENTS CRUD
  getStudents: (): Student[] => {
    return JSON.parse(localStorage.getItem(KEYS.STUDENTS) || '[]');
  },

  addStudent: (student: Omit<Student, 'id'>): Student => {
    const students = db.getStudents();
    const newStudent: Student = {
      ...student,
      id: `st-${Date.now()}`
    };
    students.push(newStudent);
    localStorage.setItem(KEYS.STUDENTS, JSON.stringify(students));
    db.addActivity('student_added', `Student ${newStudent.name} was added to ${newStudent.class}-${newStudent.section}`);
    return newStudent;
  },

  updateStudent: (updated: Student): void => {
    const students = db.getStudents();
    const index = students.findIndex((s) => s.id === updated.id);
    if (index !== -1) {
      students[index] = updated;
      localStorage.setItem(KEYS.STUDENTS, JSON.stringify(students));
      db.addActivity('student_added', `Student information for ${updated.name} was updated`);
    }
  },

  deleteStudent: (id: string): void => {
    const students = db.getStudents();
    const student = students.find(s => s.id === id);
    const filtered = students.filter((s) => s.id !== id);
    localStorage.setItem(KEYS.STUDENTS, JSON.stringify(filtered));

    // Also delete their marks and results
    const marks = db.getMarks();
    const filteredMarks = marks.filter((m) => m.student_id !== id);
    localStorage.setItem(KEYS.MARKS, JSON.stringify(filteredMarks));

    const published = db.getPublishedResults();
    const filteredPublished = published.filter((p) => p.student_id !== id);
    localStorage.setItem(KEYS.PUBLISHED, JSON.stringify(filteredPublished));

    if (student) {
      db.addActivity('student_added', `Student ${student.name} was deleted from database`);
    }
  },

  // MARKS CRUD
  getMarks: (): Mark[] => {
    return JSON.parse(localStorage.getItem(KEYS.MARKS) || '[]');
  },

  getMarksByStudent: (studentId: string): Mark[] => {
    return db.getMarks().filter((m) => m.student_id === studentId);
  },

  saveMarksList: (studentId: string, updatedMarks: Omit<Mark, 'id' | 'student_id'>[]): void => {
    const allMarks = db.getMarks();
    // Remove old marks for this student
    const filtered = allMarks.filter((m) => m.student_id !== studentId);
    
    // Create new entries
    const newList: Mark[] = updatedMarks.map((item, index) => ({
      ...item,
      id: `m-${studentId}-${item.subject_id}-${index}`,
      student_id: studentId
    }));

    filtered.push(...newList);
    localStorage.setItem(KEYS.MARKS, JSON.stringify(filtered));

    const students = db.getStudents();
    const student = students.find(s => s.id === studentId);
    if (student) {
      db.addActivity('marks_updated', `Academic marks updated for ${student.name} of ${student.class}`);
    }
  },

  // PUBLISHED STATUS
  getPublishedResults: (): PublishedResult[] => {
    return JSON.parse(localStorage.getItem(KEYS.PUBLISHED) || '[]');
  },

  getPublishedStatus: (studentId: string): boolean => {
    const pub = db.getPublishedResults().find(p => p.student_id === studentId);
    return pub ? pub.published : false;
  },

  setPublishedStatus: (studentId: string, published: boolean): void => {
    const pubList = db.getPublishedResults();
    const index = pubList.findIndex(p => p.student_id === studentId);
    if (index !== -1) {
      pubList[index].published = published;
      pubList[index].created_at = new Date().toISOString();
    } else {
      pubList.push({
        id: `pr-${Date.now()}`,
        student_id: studentId,
        published,
        created_at: new Date().toISOString()
      });
    }
    localStorage.setItem(KEYS.PUBLISHED, JSON.stringify(pubList));

    const students = db.getStudents();
    const student = students.find(s => s.id === studentId);
    if (student) {
      const type = published ? 'results_published' : 'results_unpublished';
      db.addActivity(
        type as any,
        `Result status for ${student.name} set to ${published ? 'PUBLISHED' : 'DEACTIVATED'}`
      );
    }
  },

  // PUBLISH IN BULK FOR CLASSES
  setPublishedStatusForClass: (className: string, published: boolean): void => {
    const students = db.getStudents().filter(s => s.class === className);
    students.forEach(student => {
      db.setPublishedStatus(student.id, published);
    });
    db.addActivity(
      published ? 'results_published' : 'results_unpublished',
      `All results for ${className} are now ${published ? 'PUBLISHED' : 'UNPUBLISHED'}`
    );
  },

  // ACTIVITIES
  getActivities: (): RecentActivity[] => {
    return JSON.parse(localStorage.getItem(KEYS.ACTIVITIES) || '[]');
  },

  addActivity: (type: RecentActivity['type'], description: string): void => {
    const activities = db.getActivities();
    const newAct: RecentActivity = {
      id: `act-${Date.now()}`,
      type,
      description,
      timestamp: new Date().toISOString()
    };
    activities.unshift(newAct);
    // Keep last 40 activities
    const capped = activities.slice(0, 40);
    localStorage.setItem(KEYS.ACTIVITIES, JSON.stringify(capped));
  }
};
