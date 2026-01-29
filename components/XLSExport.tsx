import React from 'react';
import { Copy, FileDown, Download } from 'lucide-react';
import { Question, QuestionType } from '../types';

interface XLSExportProps {
  questions: Question[];
  students: string[];
}

export const XLSExport: React.FC<XLSExportProps> = ({ questions, students }) => {
  // Logic to generate the 'survey' sheet content
  const generateSurveySheet = () => {
    let output = "type\tname\tlabel::Français (fr)\tlabel::Arabe (ar)\trequired\trelevant\tconstraint\tconstraint_message\tcalculation\n";
    
    // Metadata / Teacher config simulation
    output += "start\tstart_time\t\t\t\t\t\t\t\n";
    output += "end\tend_time\t\t\t\t\t\t\t\n";
    output += "today\tdate_today\t\t\t\t\t\t\t\n";
    output += "deviceid\tdevice_id\t\t\t\t\t\t\t\n";

    // Form A: Teacher Imports
    output += "note\tnote_teacher\t--- Partie A : Gestion Professeur ---\t--- الجزء أ: إدارة المعلم ---\t\t\t\t\t\n";
    output += "select_one_from_file eleves.csv\tstudent_select\tSélectionnez un élève\tاختر طالباً\ttrue\t\t\t\t\n";

    // Form B: Student Interface
    output += "note\tnote_student\t--- Partie B : Interface Élève ---\t--- الجزء ب: واجهة الطالب ---\t\t\t\t\t\n";
    output += "text\tstudent_phone\tNuméro de téléphone\tرقم الهاتف\ttrue\t\tregex(., '^[0-9]{8,15}$')\tNuméro invalide / رقم غير صالح\t\n";
    output += "text\tstudent_name\tNom (Optionnel)\tالاسم (اختياري)\tfalse\t\t\t\t\n";

    // Questions
    questions.forEach(q => {
      const typeStr = `${q.type} ${q.name}_list`;
      const relevant = q.relevant || '';
      output += `${typeStr}\t${q.name}\t${q.labelFr}\t${q.labelAr}\ttrue\t${relevant}\t\t\t\n`;
      
      // Calculate individual score for this question (Hidden calculation)
      let calcLogic = "";
      if (q.type === QuestionType.SelectOne) {
          calcLogic = `if(\$\{${q.name}\} = '${q.correctAnswer}', ${q.points}, 0)`;
      } else {
          // Robust calculation for multiple choice:
          // 1. Count selected matches count of correct options
          // 2. AND all correct options are selected
          const correctOptions = Array.isArray(q.correctAnswer) ? q.correctAnswer : [q.correctAnswer];
          const checks = correctOptions.map(opt => `selected(\$\{${q.name}\}, '${opt}')`).join(' and ');
          // if(count-selected(${q}) = 3 and selected(${q}, 'a') and selected(${q}, 'b')..., points, 0)
          calcLogic = `if(count-selected(\$\{${q.name}\}) = ${correctOptions.length} and ${checks}, ${q.points}, 0)`;
      }
      
      output += `calculate\tscore_${q.name}\t\t\t\t\t\t\t${calcLogic}\n`;
    });

    // Total Score Calculation
    const scoreSum = questions.length > 0 ? questions.map(q => `\$\{score_${q.name}\}`).join(' + ') : '0';
    const maxPoints = questions.reduce((acc, q) => acc + q.points, 0);
    
    output += `calculate\ttotal_score\t\t\t\t\t\t\t${scoreSum}\n`;
    
    // Percentage with division by zero check
    if (maxPoints > 0) {
        output += `calculate\tscore_percent\t\t\t\t\t\t\tround((\$\{total_score\} div ${maxPoints}) * 100, 1)\n`;
    } else {
        output += `calculate\tscore_percent\t\t\t\t\t\t\t0\n`;
    }
    
    // Final Note Display
    output += `note\tfinal_result\tVotre score est : \$\{score_percent\}%\tنتيجتك هي : \$\{score_percent\}%\t\t\t\t\t\n`;

    return output;
  };

  // Logic to generate the 'choices' sheet content
  const generateChoicesSheet = () => {
    let output = "list_name\tname\tlabel::Français (fr)\tlabel::Arabe (ar)\n";
    
    questions.forEach(q => {
      q.options.forEach(opt => {
        output += `${q.name}_list\t${opt.name}\t${opt.labelFr}\t${opt.labelAr}\n`;
      });
    });

    return output;
  };

  const downloadCsv = () => {
    // Generate CSV content for students
    // Assuming "name,label" format or just a list of names for name_value and label
    // Kobo typically wants "name,label" in CSV for select_one_from_file
    let csvContent = "name,label\n";
    students.forEach(s => {
        const clean = s.trim();
        if(clean) csvContent += `${clean},${clean}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "eleves.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Structure copiée ! / Structure copied!');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-amber-50 border-l-4 border-amber-400 p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <p className="text-sm text-amber-800">
          <strong>Note:</strong> Copiez ces tableaux dans les feuilles <code>survey</code> et <code>choices</code> de votre fichier Excel pour KoboToolbox.
        </p>
        <button 
           onClick={downloadCsv}
           className="bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs px-3 py-2 rounded-md font-medium flex items-center gap-2 border border-amber-300 transition-colors"
        >
            <Download className="w-4 h-4" />
            Télécharger eleves.csv
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Survey Sheet */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="bg-slate-800 text-white p-4 flex justify-between items-center">
            <h3 className="font-mono font-bold">Feuille: survey</h3>
            <button 
              onClick={() => copyToClipboard(generateSurveySheet())}
              className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded flex items-center gap-1 transition-colors"
            >
              <Copy className="w-3 h-3" /> Copier
            </button>
          </div>
          <div className="p-0 overflow-x-auto">
            <pre className="text-xs p-4 font-mono text-slate-600 whitespace-pre leading-relaxed min-w-max">
              {generateSurveySheet()}
            </pre>
          </div>
        </div>

        {/* Choices Sheet */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="bg-slate-800 text-white p-4 flex justify-between items-center">
            <h3 className="font-mono font-bold">Feuille: choices</h3>
            <button 
              onClick={() => copyToClipboard(generateChoicesSheet())}
              className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded flex items-center gap-1 transition-colors"
            >
              <Copy className="w-3 h-3" /> Copier
            </button>
          </div>
          <div className="p-0 overflow-x-auto">
            <pre className="text-xs p-4 font-mono text-slate-600 whitespace-pre leading-relaxed min-w-max">
              {generateChoicesSheet()}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};