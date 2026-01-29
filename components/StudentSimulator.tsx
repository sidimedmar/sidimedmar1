import React, { useState } from 'react';
import { Question, QuestionType, Language } from '../types';
import { Send, User, Phone, CheckCircle, AlertCircle } from 'lucide-react';

interface StudentSimulatorProps {
  questions: Question[];
  lang: Language;
  students: string[];
}

export const StudentSimulator: React.FC<StudentSimulatorProps> = ({ questions, lang, students }) => {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const t = {
    fr: {
      title: 'Évaluation Élève',
      studentSelect: 'Sélectionnez un élève',
      studentPlaceholder: '-- Choisir --',
      name: 'Nom (Optionnel)',
      phone: 'Numéro de Téléphone (Requis)',
      submit: 'Envoyer',
      required: 'Ce champ est requis.',
      invalidPhone: 'Format invalide (8-15 chiffres).',
      selectOption: 'Veuillez sélectionner au moins une option.',
      result: 'Résultat Final',
      score: 'Votre note :',
      validationError: 'Veuillez corriger les erreurs avant d\'envoyer.',
      progress: 'Progression',
    },
    ar: {
      title: 'تقييم الطالب',
      studentSelect: 'اختر طالباً',
      studentPlaceholder: '-- اختر --',
      name: 'الاسم (اختياري)',
      phone: 'رقم الهاتف (مطلوب)',
      submit: 'إرسال',
      required: 'هذا الحقل مطلوب.',
      invalidPhone: 'صيغة غير صالحة (8-15 رقم).',
      selectOption: 'يرجى تحديد خيار واحد على الأقل.',
      result: 'النتيجة النهائية',
      score: 'درجتك :',
      validationError: 'يرجى تصحيح الأخطاء قبل الإرسال.',
      progress: 'تقدم',
    }
  }[lang];

  const handleInputChange = (name: string, value: any) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field if exists
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const calculateScore = () => {
    let total = 0;
    let earned = 0;

    questions.forEach(q => {
      total += q.points;
      const userAns = formData[q.name];

      if (q.type === QuestionType.SelectOne) {
        if (userAns === q.correctAnswer) earned += q.points;
      } else {
        const correctArr = Array.isArray(q.correctAnswer) ? q.correctAnswer : [q.correctAnswer];
        const userArr = Array.isArray(userAns) ? userAns : [userAns];
        // Strict logic: All correct options selected AND no incorrect options
        const isCorrect = correctArr.length === userArr.length &&
                          correctArr.every((val: string) => userArr.includes(val)) &&
                          userArr.every((val: string) => correctArr.includes(val));

        if (isCorrect) earned += q.points;
      }
    });

    return { earned, total };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    // Phone Validation
    const phone = formData['phone'];
    const phoneRegex = /^[0-9]{8,15}$/;
    if (!phone) {
      newErrors['phone'] = t.required;
    } else if (!phoneRegex.test(phone)) {
      newErrors['phone'] = t.invalidPhone;
    }

    // Student Selection Validation (Simulating Form A constraint)
    if (!formData['student_select']) {
      newErrors['student_select'] = t.required;
    }

    // Question Validation
    questions.forEach(q => {
       // Check relevance if implemented in simulator, for now assume all visible
       if (!formData[q.name] || (Array.isArray(formData[q.name]) && formData[q.name].length === 0)) {
           newErrors[q.name] = q.type === QuestionType.SelectMultiple ? t.selectOption : t.required;
       }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Scroll to top error
      const firstError = document.querySelector('.border-red-500, .ring-red-100');
      firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const { earned, total } = calculateScore();
    setScore(total > 0 ? Math.round((earned / total) * 100) : 0);
    setSubmitted(true);
  };

  const answeredCount = questions.filter(q => {
    const val = formData[q.name];
    return val && (Array.isArray(val) ? val.length > 0 : true);
  }).length;
  
  const progressPercent = Math.round((answeredCount / questions.length) * 100) || 0;

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center animate-in zoom-in duration-300">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 text-green-600">
          <CheckCircle className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">{t.result}</h2>
        <p className="text-lg text-slate-600 mb-6">{t.score} <span className="font-bold text-indigo-600 text-2xl">{score}%</span></p>
        <button
          onClick={() => { setSubmitted(false); setFormData({}); setErrors({}); }}
          className="text-indigo-600 hover:underline font-medium"
        >
          {lang === 'fr' ? 'Nouveau test' : 'اختبار جديد'}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-10">
      
      {/* Progress Bar */}
      <div className="mb-6 bg-white p-4 rounded-xl shadow-sm border border-slate-200 sticky top-20 z-10">
        <div className="flex justify-between text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">
          <span>{t.progress}</span>
          <span>{answeredCount} / {questions.length}</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2.5">
          <div className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }}></div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold text-slate-800 mb-6 border-b pb-4">{t.title}</h2>

          {/* Teacher/Student Selection (Form A) */}
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
             <label className="block text-sm font-medium text-blue-900 mb-1">
               {t.studentSelect} (Form A) <span className="text-red-500">*</span>
             </label>
             <select
                value={formData['student_select'] || ''}
                onChange={(e) => handleInputChange('student_select', e.target.value)}
                className={`w-full p-2 border rounded bg-white focus:ring-2 focus:ring-blue-500 outline-none ${errors['student_select'] ? 'border-red-500' : 'border-blue-200'}`}
             >
                <option value="">{t.studentPlaceholder}</option>
                {students.filter(s => s.trim()).map((s, idx) => (
                   <option key={idx} value={s.trim()}>{s.trim()}</option>
                ))}
             </select>
             {errors['student_select'] && <p className="text-xs text-red-500 mt-1">{errors['student_select']}</p>}
          </div>

          {/* Identity Section */}
          <div className="space-y-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-1">
                <User className="w-4 h-4" /> {t.name}
              </label>
              <input
                type="text"
                value={formData['name'] || ''}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-1">
                <Phone className="w-4 h-4" /> {t.phone} <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                placeholder="12345678"
                value={formData['phone'] || ''}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className={`w-full p-3 bg-slate-50 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${errors['phone'] ? 'border-red-500 bg-red-50' : 'border-slate-200'}`}
              />
              {errors['phone'] && <p className="text-xs text-red-500 mt-1">{errors['phone']}</p>}
            </div>
          </div>
        </div>

        {/* Questions */}
        {questions.map((q) => (
          <div key={q.id} className={`bg-white p-6 rounded-xl shadow-sm border ${errors[q.name] ? 'border-red-300 ring-2 ring-red-100' : 'border-slate-200'}`}>
            <h3 className="font-semibold text-lg text-slate-800 mb-4">
              {lang === 'fr' ? q.labelFr : q.labelAr}
            </h3>

            <div className="space-y-3">
              {q.options.map((opt) => (
                <label key={opt.name} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200 cursor-pointer transition-all">
                  {q.type === QuestionType.SelectOne ? (
                    <input
                      type="radio"
                      name={q.name}
                      value={opt.name}
                      checked={formData[q.name] === opt.name}
                      onChange={(e) => handleInputChange(q.name, e.target.value)}
                      className="w-5 h-5 text-indigo-600 border-slate-300 focus:ring-indigo-500"
                    />
                  ) : (
                    <input
                      type="checkbox"
                      value={opt.name}
                      checked={(formData[q.name] || []).includes(opt.name)}
                      onChange={(e) => {
                        const current = formData[q.name] || [];
                        const newValue = e.target.checked
                          ? [...current, opt.name]
                          : current.filter((v: string) => v !== opt.name);
                        handleInputChange(q.name, newValue);
                      }}
                      className="w-5 h-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                    />
                  )}
                  <span className="text-slate-700">
                    {lang === 'fr' ? opt.labelFr : opt.labelAr}
                  </span>
                </label>
              ))}
            </div>
             {errors[q.name] && <p className="text-xs text-red-500 mt-2 flex items-center gap-1"><AlertCircle className="w-3 h-3"/> {errors[q.name]}</p>}
          </div>
        ))}

        {Object.keys(errors).length > 0 && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-center text-sm font-medium">
                {t.validationError}
            </div>
        )}

        <button
          type="submit"
          className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
        >
          <span>{t.submit}</span>
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};