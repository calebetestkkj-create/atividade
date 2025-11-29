import React from 'react';
import { ActivityData } from '../types';
import PDFGenerator from './PDFGenerator';
import { BookOpen, HelpCircle, Palette, Search, Star } from 'lucide-react';

interface ActivityDisplayProps {
  data: ActivityData;
  onReset: () => void;
}

const ActivityDisplay: React.FC<ActivityDisplayProps> = ({ data, onReset }) => {
  
  const getDifficultyColor = (diff: string) => {
      switch(diff) {
          case 'easy': return 'bg-green-100 text-green-700 border-green-200';
          case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
          case 'hard': return 'bg-red-100 text-red-700 border-red-200';
          default: return 'bg-gray-100 text-gray-700';
      }
  };

  const getDifficultyLabel = (diff: string) => {
      switch(diff) {
          case 'easy': return 'Nível Fácil';
          case 'medium': return 'Nível Médio';
          case 'hard': return 'Nível Difícil';
          default: return '';
      }
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border-4 border-brand-blue/20">
        
        {/* Header */}
        <div className="bg-brand-blue p-8 text-center text-white relative">
          <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold border ${getDifficultyColor(data.difficulty)} bg-white`}>
            {getDifficultyLabel(data.difficulty)}
          </div>
          <h1 className="font-display text-4xl md:text-5xl mb-2">{data.title}</h1>
          <p className="text-xl opacity-90 font-sans italic">{data.bibleReference}</p>
        </div>

        <div className="p-8 space-y-10">
          
          {/* Memory Verse */}
          <div className="bg-brand-yellow/20 p-6 rounded-2xl border-l-8 border-brand-yellow">
            <h3 className="text-brand-yellow font-bold text-lg mb-2 uppercase tracking-wide flex items-center gap-2">
                <Star size={20} className="fill-current" />
                Versículo para Memorizar
            </h3>
            <p className="text-2xl font-display text-gray-800 text-center">"{data.memoryVerse}"</p>
          </div>

          {/* Story Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-brand-purple">
              <BookOpen size={28} />
              <h2 className="text-2xl font-bold font-display">A História</h2>
            </div>
            <div className="text-gray-700 text-lg leading-relaxed bg-purple-50 p-6 rounded-2xl whitespace-pre-line">
              {data.storySummary}
            </div>
          </div>

          {/* Activities Grid */}
          <div className="grid md:grid-cols-2 gap-8">
            
            {/* Quiz */}
            <div className="space-y-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 text-brand-pink">
                <HelpCircle size={28} />
                <h2 className="text-2xl font-bold font-display">Quiz Bíblico</h2>
              </div>
              <div className="space-y-4">
                {data.questions.map((q, idx) => (
                  <div key={idx} className="bg-pink-50 p-4 rounded-xl">
                    <p className="font-bold text-gray-800 mb-2">{idx + 1}. {q.question}</p>
                    <ul className="space-y-1">
                      {q.options.map((opt, i) => (
                        <li key={i} className="flex items-center gap-2 text-gray-600">
                          <div className="w-4 h-4 rounded-full border-2 border-brand-pink" />
                          {opt}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Word Search Info */}
            <div className="space-y-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 text-brand-blue">
                <Search size={28} />
                <h2 className="text-2xl font-bold font-display">Caça-Palavras</h2>
              </div>
              <div className="bg-blue-50 p-6 rounded-xl h-full">
                <p className="text-sm text-gray-500 mb-4">Estas palavras estão escondidas no PDF:</p>
                <div className="flex flex-wrap gap-3">
                  {data.wordSearchWords.map((word, idx) => (
                    <span key={idx} className="bg-white text-brand-blue border border-brand-blue px-3 py-1 rounded-full font-bold shadow-sm">
                      {word}
                    </span>
                  ))}
                </div>
                <div className="mt-8 text-center text-gray-400 text-sm italic border-t border-blue-200 pt-4">
                    Baixe o PDF para jogar!
                </div>
              </div>
            </div>
          </div>

          {/* Coloring Section */}
          <div className="space-y-4">
              <div className="flex items-center gap-3 text-brand-green">
                <Palette size={28} />
                <h2 className="text-2xl font-bold font-display">Para Pintar</h2>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-2xl border-2 border-dashed border-gray-300 flex flex-col items-center">
                 {data.coloringPageBase64 ? (
                     <div className="relative group">
                         <img 
                            src={`data:image/png;base64,${data.coloringPageBase64}`} 
                            alt="Desenho para colorir" 
                            className="max-h-96 rounded-lg shadow-md bg-white p-2"
                         />
                         <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                             <p className="text-white font-bold">Disponível no PDF</p>
                         </div>
                     </div>
                 ) : (
                    <div className="h-64 w-full bg-white flex items-center justify-center text-gray-400 rounded-lg">
                        Imagem sendo gerada...
                    </div>
                 )}
                 <p className="mt-4 text-center text-gray-600 italic">{data.drawingPrompt}</p>
              </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="bg-gray-50 p-8 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
          <button 
            onClick={onReset}
            className="text-gray-500 hover:text-gray-700 font-semibold px-6 py-3 rounded-full hover:bg-gray-100 transition-colors"
          >
            ← Criar Outra Atividade
          </button>
          <div className="flex flex-col items-end">
            <PDFGenerator data={data} />
            <p className="text-xs text-gray-400 mt-2 text-center sm:text-right max-w-xs">
                O PDF inclui a história, quiz, caça-palavras jogável e o desenho para colorir.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityDisplay;