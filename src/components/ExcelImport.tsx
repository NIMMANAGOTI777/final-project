import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { db } from '../lib/db';
import { Student, Mark } from '../types';
import { SUBJECT_ID_MAP, calculateSubjectTotalAndGrade, SUBJECTS_LIST } from '../utils/grade';
import { ArrowUpFromLine, CheckCircle, AlertTriangle, FileSpreadsheet, Download, RefreshCw } from 'lucide-react';

interface ReportRow {
  status: 'success' | 'error';
  message: string;
  item: string;
}

export default function ExcelImport({ onImportSuccess }: { onImportSuccess: () => void }) {
  const [dragActive, setDragActive] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [importSummary, setImportSummary] = useState<ReportRow[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const downloadSampleTemplate = () => {
    const sampleStudents = [
      {
        'Student Name': 'Ganesh Yadav',
        'Roll Number': '201',
        'Class': 'Class 10',
        'Section': 'A',
        'Father Name': 'Ram Yadav',
        'Mobile Number': '9440123456',
        'Telugu_FA1': 15, 'Telugu_FA2': 16, 'Telugu_FA3': 18, 'Telugu_FA4': 17, 'Telugu_SA1': 75, 'Telugu_SA2': 82,
        'Hindi_FA1': 16, 'Hindi_FA2': 14, 'Hindi_FA3': 15, 'Hindi_FA4': 14, 'Hindi_SA1': 70, 'Hindi_SA2': 78,
        'English_FA1': 18, 'English_FA2': 19, 'English_FA3': 17, 'English_FA4': 18, 'English_SA1': 85, 'English_SA2': 88,
        'Mathematics_FA1': 20, 'Mathematics_FA2': 19, 'Mathematics_FA3': 19, 'Mathematics_FA4': 20, 'Mathematics_SA1': 95, 'Mathematics_SA2': 98,
        'Science_FA1': 17, 'Science_FA2': 18, 'Science_FA3': 16, 'Science_FA4': 17, 'Science_SA1': 80, 'Science_SA2': 84,
        'Social Studies_FA1': 15, 'Social Studies_FA2': 16, 'Social Studies_FA3': 17, 'Social Studies_FA4': 15, 'Social Studies_SA1': 78, 'Social Studies_SA2': 80
      },
      {
        'Student Name': 'Saraswathi Devi',
        'Roll Number': '202',
        'Class': 'Class 10',
        'Section': 'B',
        'Father Name': 'Narayana Swamy',
        'Mobile Number': '8500654321',
        'Telugu_FA1': 19, 'Telugu_FA2': 18, 'Telugu_FA3': 17, 'Telugu_FA4': 19, 'Telugu_SA1': 88, 'Telugu_SA2': 92,
        'English_FA1': 17, 'English_FA2': 16, 'English_FA3': 18, 'English_FA4': 18, 'English_SA1': 82, 'English_SA2': 86
        // Rest can be blank, testing partial fields support
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleStudents);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students_and_Marks');
    XLSX.writeFile(workbook, 'Academic_Results_Template.xlsx');
  };

  const processFile = (file: File) => {
    setProcessing(true);
    setImportSummary(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) throw new Error("Could not read file contents");

        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json: any[] = XLSX.utils.sheet_to_json(worksheet);

        if (!json || json.length === 0) {
          throw new Error("Excel template is empty or contains no valid rows");
        }

        const summaryReports: ReportRow[] = [];
        const existingStudents = db.getStudents();
        let successCount = 0;

        json.forEach((row, index) => {
          const rowNum = index + 2; // Rows are 1-index + header row
          
          // Extracts base student fields
          const name = row['Student Name']?.toString().trim();
          const roll_number = row['Roll Number']?.toString().trim();
          const studentClass = row['Class']?.toString().trim();
          const section = row['Section']?.toString().trim() || 'A';
          const father_name = row['Father Name']?.toString().trim() || 'N/A';
          const mobile = row['Mobile Number']?.toString().trim() || 'N/A';
          const admission_number = row['Admission Number']?.toString().trim() || row['Admission No']?.toString().trim() || `ADM-${roll_number}`;
          const caste = row['Caste']?.toString().trim();
          const pen_number = row['PEN Number']?.toString().trim() || row['PEN']?.toString().trim();

          if (!name || !roll_number || !studentClass) {
            summaryReports.push({
              status: 'error',
              item: `Row ${rowNum}`,
              message: `Missing mandatory fields: Name, Roll Number, or Class is required.`
            });
            return;
          }

          // Validate duplicate roll numbers in database within same class
          const isRollInDB = existingStudents.some(
            (s) => s.class === studentClass && s.roll_number.toLowerCase() === roll_number.toLowerCase()
          );

          if (isRollInDB) {
            summaryReports.push({
              status: 'error',
              item: `Roll No: ${roll_number}`,
              message: `Duplicate roll number already exists for this class in application database.`
            });
            return;
          }

          // Insert Student
          const newStudent = db.addStudent({
            name,
            roll_number,
            admission_number,
            class: studentClass,
            section,
            father_name,
            mobile,
            caste,
            pen_number
          });

          // Process and map marks for this student
          const studentMarks: Omit<Mark, 'id' | 'student_id'>[] = [];
          
          SUBJECTS_LIST.forEach((sub) => {
            // Find keys like Telugu_FA1, Telugu_FA2, etc.
            const findKey = (subName: string, assess: string) => {
              // Exact match or variations
              const variations = [
                `${subName}_${assess}`,
                `${subName} ${assess}`,
                `${subName}_${assess.toLowerCase()}`,
                `${subName}_${assess.toUpperCase()}`,
                `${subName} ${assess.toLowerCase()}`,
                `${subName} ${assess.toUpperCase()}`
              ];
              for (const v of variations) {
                if (row[v] !== undefined) return Number(row[v]);
              }
              return 0; // Default to 0
            };

            const fa1 = findKey(sub.name, 'FA1');
            const fa2 = findKey(sub.name, 'FA2');
            const fa3 = findKey(sub.name, 'FA3');
            const fa4 = findKey(sub.name, 'FA4');
            const sa1 = findKey(sub.name, 'SA1');
            const sa2 = findKey(sub.name, 'SA2');

            const { total, percentage, grade } = calculateSubjectTotalAndGrade({ fa1, fa2, fa3, fa4, sa1, sa2 });

            studentMarks.push({
              subject_id: sub.id,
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

          // Save final marks of student
          db.saveMarksList(newStudent.id, studentMarks);
          successCount++;

          summaryReports.push({
            status: 'success',
            item: `${name} (Roll: ${roll_number})`,
            message: `Successfully imported student record with ${studentMarks.filter(m => (m.fa1 + m.sa1) > 0).length} graded modules.`
          });
        });

        // Add custom timeline activity
        if (successCount > 0) {
          db.addActivity('student_added', `Bulk imported ${successCount} student records from upload file.`);
          onImportSuccess();
        }

        setImportSummary(summaryReports);
      } catch (err: any) {
        setImportSummary([{
          status: 'error',
          item: 'File Import Error',
          message: err.message || 'The spreadsheet format could not be verified.'
        }]);
      } finally {
        setProcessing(false);
      }
    };

    reader.onerror = () => {
      setImportSummary([{
        status: 'error',
        item: 'Reader Failure',
        message: 'The file reader could not load the spreadsheet contents.'
      }]);
      setProcessing(false);
    };

    reader.readAsBinaryString(file);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const fileSuccessCount = importSummary?.filter(r => r.status === 'success').length || 0;
  const fileErrorCount = importSummary?.filter(r => r.status === 'error').length || 0;

  return (
    <div className="space-y-6">
      {/* Instructions header */}
      <div className="bg-white border border-slate-200 rounded p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wider font-mono">Bulk Excel/CSV Integration</h4>
          <p className="text-slate-500 text-xs mt-1 max-w-xl">
            You can batch import students and subject marks in one click using a standard spreadsheet. Download our reference template, fill student columns, and upload safely here. Duplicate roll numbers will be validated and reports generated.
          </p>
        </div>
        <button
          onClick={downloadSampleTemplate}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-4 rounded transition-colors shadow-sm whitespace-nowrap self-start md:self-auto font-mono uppercase tracking-wider"
        >
          <Download size={13} />
          Download Excel Template
        </button>
      </div>

      {/* Drag & Drop Space */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        className={`border border-dashed rounded p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-150 ${
          dragActive
            ? 'border-blue-600 bg-blue-50/50'
            : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx, .xls, .csv"
          onChange={handleFileChange}
          className="hidden"
        />

        {processing ? (
          <div className="space-y-3">
            <RefreshCw className="animate-spin text-blue-600 mx-auto" size={28} />
            <p className="text-slate-600 font-bold text-xs uppercase tracking-wide font-mono">Processing Excel database records...</p>
            <p className="text-slate-400 text-xs">Matching rows, calculating total sums and validating roll numbers</p>
          </div>
        ) : (
          <div className="space-y-4 max-w-sm">
            <div className="p-3 bg-blue-50 border border-blue-100 rounded text-blue-600 w-10 h-10 flex items-center justify-center mx-auto">
              <FileSpreadsheet size={18} />
            </div>
            <div>
              <p className="font-bold text-slate-700 text-xs uppercase tracking-wider font-mono">
                Drag and drop your Excel or CSV file here
              </p>
              <p className="text-slate-400 text-xs mt-1">
                Supported formats: <strong className="text-slate-500">.xlsx, .xls, .csv</strong> (Max 5MB)
              </p>
            </div>
            <button
              type="button"
              className="mt-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] uppercase tracking-wider font-mono px-4 py-1.5 rounded transition-colors border border-slate-200"
            >
              Browse Files
            </button>
          </div>
        )}
      </div>

      {/* Reports Summary Panel */}
      {importSummary && (
        <div className="bg-white border border-slate-200 rounded overflow-hidden shadow-sm">
          <div className="border-b border-slate-200 bg-slate-50/80 px-4 py-3 flex items-center justify-between">
            <h5 className="font-bold text-slate-800 text-[10px] font-mono uppercase tracking-wider">
              Import Processing Report
            </h5>
            <div className="flex gap-2">
              <span className="text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 font-mono">
                <CheckCircle size={11} /> {fileSuccessCount}
              </span>
              {fileErrorCount > 0 && (
                <span className="text-red-700 bg-red-50 border border-red-100 px-2.5 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 font-mono">
                  <AlertTriangle size={11} /> {fileErrorCount}
                </span>
              )}
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
            {importSummary.map((report, idx) => (
              <div
                key={idx}
                className={`p-3 text-xs flex items-start gap-3 justify-between font-semibold ${
                  report.status === 'success' ? 'bg-emerald-50/10' : 'bg-red-50/10'
                }`}
              >
                <div className="flex gap-2 items-start text-xs">
                  {report.status === 'success' ? (
                    <CheckCircle className="text-emerald-600 flex-shrink-0 mt-0.5" size={13} />
                  ) : (
                    <AlertTriangle className="text-rose-500 flex-shrink-0 mt-0.5" size={13} />
                  )}
                  <div>
                    <span className="font-bold text-slate-800 mr-2">{report.item}</span>
                    <span className="text-slate-600 font-medium">{report.message}</span>
                  </div>
                </div>
                <span
                  className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${
                    report.status === 'success'
                      ? 'text-emerald-700 bg-emerald-50 border-emerald-100'
                      : 'text-red-700 bg-red-50 border-red-100'
                  }`}
                >
                  {report.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
