import React, { useRef } from 'react';
import { Plus, Trash2, CheckCircle2, FileSpreadsheet, Users, Upload } from 'lucide-react';
import { Question, QuestionType, Option, Language } from '../types';

interface TeacherEditorProps {
  questions: Question[];
  setQuestions: React.Dispatch<React.SetStateAction<Question[]>>;
  lang: Language;
  students: string[];
  setStudents: React.Dispatch<React.SetStateAction<string[]>>;
}

export const TeacherEditor: React.FC<TeacherEditorProps> = ({ 
  questions, 
  setQuestions, 
  lang,
  students,
  setStudents
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = {
    fr: {
      title: 'Configuration du Quiz (Professeur)',
      studentListTitle: "Base de données Élèves (eleves.csv)",
      studentListPlaceholder: "Entrez un nom par ligne...",
      studentListDesc: "Ces noms seront utilisés pour simuler le fichier 'eleves.csv' et populer l'option select_one_from_file.",
      uploadCsv: "Charger un fichier CSV",
      addQuestion: 'Ajouter une question',
      qLabelFr: 'Question (Français)',
      qLabelAr: 'Question (Arabe)',
      varName: 'Nom de la variable (anglais, sans espace)',
      type: 'Type de réponse',
      single: 'Choix Unique',
      multiple: 'Choix Multiples',
      points: 'Points',
      relevant: 'Logique Conditionnelle (Relevant)',
      options: 'Options de réponse',
      addOption: 'Ajouter une option',
      optLabelFr: 'Label (Fr)',
      optLabelAr: 'Label (Ar)',
      optValue: 'Valeur XML',
      correct: 'Correct',
      delete: 'Supprimer',
      fileError: "Erreur : Format de fichier non reconnu. Essayez un fichier CSV avec une colonne 'label' ou une liste simple.",
    },
    ar: {
      title: 'إعداد الاختبار (المعلم)',
      studentListTitle: "قاعدة بيانات الطلاب (eleves.csv)",
      studentListPlaceholder: "أدخل اسماً واحداً في كل سطر...",
      studentListDesc: "سيتم استخدام هذه الأسماء لمحاكاة ملف 'eleves.csv' وتعبئة خيار select_one_from_file.",
      uploadCsv: "تحميل ملف CSV",
      addQuestion: 'إضافة سؤال',
      qLabelFr: 'السؤال (فرنسي)',
      qLabelAr: 'السؤال (عربي)',
      varName: 'اسم المتغير (إنجليزي، بدون مسافات)',
      type: 'نوع الإجابة',
      single: 'اختيار وحيد',
      multiple: 'اختيارات متعددة',
      points: 'نقاط',
      relevant: 'المنطق الشرطي (Relevant)',
      options: 'خيارات الإجابة',
      addOption: 'إضافة خيار',
      optLabelFr: 'تسمية (فرنسي)',
      optLabelAr: 'تسمية (عربي)',
      optValue: 'قيمة XML',
      correct: 'صحيح',
      delete: 'حذف',
      fileError: "خطأ: تنسيق الملف غير معروف. جرب ملف CSV يحتوي على عمود 'label' أو قائمة بسيطة.",
    }
  }[lang];

  const handleAddQuestion = () => {
    const newId = Date.now().toString();
    setQuestions([
      ...questions,
      {
        id: newId,
        name: `q_${questions.length + 1}`,
        type: QuestionType.SelectOne,
        labelFr: '',
        labelAr: '',
        options: [{ name: 'a', labelFr: '', labelAr: '' }, { name: 'b', labelFr: '', labelAr: '' }],
        correctAnswer: '',
        points: 1,
        relevant: '',
      },
    ]);
  };

  const updateQuestion = (id: string, field: keyof Question, value: any) => {
    setQuestions(questions.map(q => (q.id === id ? { ...q, [field]: value } : q)));
  };

  const updateOption = (qId: string, optIndex: number, field: keyof Option, value: string) => {
    setQuestions(questions.map(q => {
      if (q.id !== qId) return q;
      const newOptions = [...q.options];
      newOptions[optIndex] = { ...newOptions[optIndex], [field]: value };
      return { ...q, options: newOptions };
    }));
  };

  const toggleCorrectAnswer = (qId: string, optName: string) => {
    setQuestions(questions.map(q => {
      if (q.id !== qId) return q;
      if (q.type === QuestionType.SelectOne) {
        return { ...q, correctAnswer: optName };
      } else {
        const current = Array.isArray(q.correctAnswer) ? q.correctAnswer : [];
        const newCorrect = current.includes(optName)
          ? current.filter(c => c !== optName)
          : [...current, optName];
        return { ...q, correctAnswer: newCorrect };
      }
    }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (!content) return;

      const lines = content.split(/\r?\n/).filter(line => line.trim());
      if (lines.length === 0) return;

      let extractedNames: string[] = [];
      const firstLine = lines[0].toLowerCase();

      // Detection logic: check for CSV headers
      if (firstLine.includes(',') && (firstLine.includes('name') || firstLine.includes('label'))) {
         const headers = firstLine.split(',').map(h => h.trim());
         const labelIndex = headers.indexOf('label');
         const nameIndex = headers.indexOf('name');
         // Prefer label, fallback to name
         const targetIndex = labelIndex !== -1 ? labelIndex : nameIndex;

         if (targetIndex !== -1) {
             extractedNames = lines.slice(1).map(line => {
                 // Handle simple comma splitting (does not handle quoted CSV values properly but sufficient for simple lists)
                 const cols = line.split(',');
                 return cols[targetIndex]?.trim();
             }).filter(Boolean);
         } else {
             // Fallback to raw lines if headers found but indices confused
             extractedNames = lines;
         }
      } else {
         // Assume simple list or take the first non-empty column/part
         extractedNames = lines.map(line => {
            // Remove quotes if present
            const clean = line.replace(/['"]/g, '').trim();
            // If comma exists, take first part (often name or label)
            return clean.split(',')[0].trim();
         }).filter(Boolean);
      }
      
      if (extractedNames.length > 0) {
        setStudents(extractedNames);
      } else {
        alert(t.fileError);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Student List Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            {t.studentListTitle}
            </h3>
            <button
                onClick={() => fileInputRef.current?.click()}
                className="text-sm bg-indigo-50 text-indigo-700 px-3 py-2 rounded-lg hover:bg-indigo-100 transition-colors flex items-center gap-2 font-medium"
            >
                <Upload className="w-4 h-4" />
                {t.uploadCsv}
            </button>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".csv,.txt"
                className="hidden"
            />
        </div>
        <div className="space-y-4">
          <textarea
            value={students.join('\n')}
            onChange={(e) => setStudents(e.target.value.split('\n'))}
            className="w-full h-32 p-3 border border-slate-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-y"
            placeholder={t.studentListPlaceholder}
            dir="auto"
          />
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <FileSpreadsheet className="w-4 h-4" />
            <p>{t.studentListDesc}</p>
          </div>
        </div>
      </div>

      {/* Questions Section */}
      {questions.map((q, qIdx) => (
        <div key={q.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 relative group">
          <button
            onClick={() => setQuestions(questions.filter(item => item.id !== q.id))}
            className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors p-2"
          >
            <Trash2 className="w-5 h-5" />
          </button>

          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-sm">#{qIdx + 1}</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
             {/* Variable Name */}
             <div className="col-span-1 md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  {t.varName}
                </label>
                <input
                  type="text"
                  value={q.name}
                  onChange={(e) => updateQuestion(q.id, 'name', e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-mono text-sm"
                />
             </div>

            {/* Labels */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                {t.qLabelFr}
              </label>
              <input
                type="text"
                value={q.labelFr}
                onChange={(e) => updateQuestion(q.id, 'labelFr', e.target.value)}
                className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 text-right">
                {t.qLabelAr}
              </label>
              <input
                type="text"
                value={q.labelAr}
                onChange={(e) => updateQuestion(q.id, 'labelAr', e.target.value)}
                className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 outline-none text-right"
                dir="rtl"
              />
            </div>

            {/* Type & Points */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                {t.type}
              </label>
              <select
                value={q.type}
                onChange={(e) => updateQuestion(q.id, 'type', e.target.value as QuestionType)}
                className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
              >
                <option value={QuestionType.SelectOne}>{t.single}</option>
                <option value={QuestionType.SelectMultiple}>{t.multiple}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                {t.points}
              </label>
              <input
                type="number"
                value={q.points}
                onChange={(e) => updateQuestion(q.id, 'points', parseInt(e.target.value) || 0)}
                className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            {/* Relevant (Logic) */}
            <div className="col-span-1 md:col-span-2 mt-2 pt-2 border-t border-slate-100">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                {t.relevant}
              </label>
              <input
                type="text"
                value={q.relevant || ''}
                onChange={(e) => updateQuestion(q.id, 'relevant', e.target.value)}
                placeholder="\${q1} = 'a'"
                className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm bg-slate-50 text-slate-600"
                dir="ltr"
              />
            </div>
          </div>

          {/* Options */}
          <div className="bg-slate-50 p-4 rounded-lg">
            <h4 className="text-sm font-semibold text-slate-700 mb-3">{t.options}</h4>
            <div className="space-y-3">
              {q.options.map((opt, idx) => (
                <div key={idx} className="flex flex-wrap md:flex-nowrap gap-2 items-center">
                  <button
                    onClick={() => toggleCorrectAnswer(q.id, opt.name)}
                    className={`p-2 rounded-full transition-colors ${
                      (Array.isArray(q.correctAnswer) ? q.correctAnswer.includes(opt.name) : q.correctAnswer === opt.name)
                        ? 'bg-green-100 text-green-600 hover:bg-green-200'
                        : 'bg-slate-200 text-slate-400 hover:bg-slate-300'
                    }`}
                    title={t.correct}
                  >
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                  <input
                    type="text"
                    placeholder="XML Value"
                    value={opt.name}
                    onChange={(e) => updateOption(q.id, idx, 'name', e.target.value)}
                    className="w-20 p-2 text-sm border border-slate-300 rounded font-mono"
                  />
                  <input
                    type="text"
                    placeholder="Français"
                    value={opt.labelFr}
                    onChange={(e) => updateOption(q.id, idx, 'labelFr', e.target.value)}
                    className="flex-1 p-2 text-sm border border-slate-300 rounded"
                    dir="ltr"
                  />
                  <input
                    type="text"
                    placeholder="العربية"
                    value={opt.labelAr}
                    onChange={(e) => updateOption(q.id, idx, 'labelAr', e.target.value)}
                    className="flex-1 p-2 text-sm border border-slate-300 rounded text-right"
                    dir="rtl"
                  />
                  <button
                     onClick={() => {
                        const newOpts = q.options.filter((_, i) => i !== idx);
                        updateQuestion(q.id, 'options', newOpts);
                     }}
                     className="text-slate-400 hover:text-red-500"
                  >
                      <Trash2 className="w-4 h-4"/>
                  </button>
                </div>
              ))}
              <button
                onClick={() => {
                   const newOpt = { name: `opt_${q.options.length + 1}`, labelFr: '', labelAr: '' };
                   updateQuestion(q.id, 'options', [...q.options, newOpt]);
                }}
                className="text-sm text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 mt-2"
              >
                <Plus className="w-4 h-4" /> {t.addOption}
              </button>
            </div>
          </div>
        </div>
      ))}

      <button
        onClick={handleAddQuestion}
        className="w-full py-4 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 hover:border-indigo-500 hover:text-indigo-600 transition-all flex flex-col items-center justify-center gap-2"
      >
        <Plus className="w-8 h-8" />
        <span className="font-medium">{t.addQuestion}</span>
      </button>
    </div>
  );
};