import React, { useState } from 'react';
import { Layout, GraduationCap, FileCode, Users } from 'lucide-react';
import { LanguageSwitch } from './components/LanguageSwitch';
import { TeacherEditor } from './components/TeacherEditor';
import { StudentSimulator } from './components/StudentSimulator';
import { XLSExport } from './components/XLSExport';
import { Language, Question, QuestionType } from './types';

function App() {
  const [lang, setLang] = useState<Language>('fr');
  const [activeTab, setActiveTab] = useState<'teacher' | 'student' | 'export'>('teacher');
  
  // Student list state
  const [students, setStudents] = useState<string[]>(['Ahmed', 'Sarah', 'Jean', 'Marie']);
  
  // Initial demo state
  const [questions, setQuestions] = useState<Question[]>([
    {
      id: '1',
      name: 'math_q1',
      type: QuestionType.SelectOne,
      labelFr: 'Combien font 5 + 7 ?',
      labelAr: 'كم يساوي 5 + 7 ؟',
      options: [
        { name: '10', labelFr: 'Dix', labelAr: 'عشرة' },
        { name: '12', labelFr: 'Douze', labelAr: 'اثني عشر' },
        { name: '15', labelFr: 'Quinze', labelAr: 'خمسة عشر' },
      ],
      correctAnswer: '12',
      points: 5,
      relevant: ''
    },
    {
      id: '2',
      name: 'geo_q1',
      type: QuestionType.SelectMultiple,
      labelFr: 'Quelles sont les couleurs du drapeau français ?',
      labelAr: 'ما هي ألوان العلم الفرنسي؟',
      options: [
        { name: 'blue', labelFr: 'Bleu', labelAr: 'أزرق' },
        { name: 'green', labelFr: 'Vert', labelAr: 'أخضر' },
        { name: 'white', labelFr: 'Blanc', labelAr: 'أبيض' },
        { name: 'red', labelFr: 'Rouge', labelAr: 'أحمر' },
      ],
      correctAnswer: ['blue', 'white', 'red'],
      points: 5,
      relevant: "${math_q1} = '12'"
    }
  ]);

  const navItems = [
    { id: 'teacher', label: lang === 'fr' ? 'Configuration Prof' : 'إعداد المعلم', icon: Users },
    { id: 'student', label: lang === 'fr' ? 'Test Élève' : 'اختبار الطالب', icon: GraduationCap },
    { id: 'export', label: lang === 'fr' ? 'Export XLSForm' : 'تصدير XLSForm', icon: FileCode },
  ];

  return (
    <div className={`min-h-screen bg-slate-50 font-sans ${lang === 'ar' ? 'font-arabic' : ''}`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <Layout className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 hidden sm:block">
              {lang === 'fr' ? 'KoboForm Builder' : 'منشئ نماذج كوبو'}
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <LanguageSwitch currentLang={lang} onToggle={setLang} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 bg-slate-100 p-1 rounded-xl w-fit mx-auto md:mx-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium transition-all ${
                  activeTab === item.id
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Views */}
        <div className="min-h-[500px]">
          {activeTab === 'teacher' && (
            <TeacherEditor 
              questions={questions} 
              setQuestions={setQuestions} 
              lang={lang} 
              students={students}
              setStudents={setStudents}
            />
          )}
          {activeTab === 'student' && (
            <StudentSimulator 
              questions={questions} 
              lang={lang} 
              students={students}
            />
          )}
          {activeTab === 'export' && (
            <XLSExport 
              questions={questions} 
              students={students}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;