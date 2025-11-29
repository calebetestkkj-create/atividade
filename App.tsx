import React, { useState } from 'react';
import { generateActivity } from './services/geminiService';
import { ActivityData, Difficulty } from './types';
import ActivityDisplay from './components/ActivityDisplay';
import { Sparkles, Loader2, BookHeart, Baby, BookOpen, GraduationCap } from 'lucide-react';

const App: React.FC = () => {
  const [theme, setTheme] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [loading, setLoading] = useState(false);
  const [activityData, setActivityData] = useState<ActivityData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!theme.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const data = await generateActivity(theme, difficulty);
      setActivityData(data);
    } catch (err) {
      console.error(err);
      setError("Ops! Tivemos um problema ao criar a atividade. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setActivityData(null);
    setTheme('');
    setError(null);
  };

  if (activityData) {
    return <ActivityDisplay data={activityData} onReset={handleReset} />;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-blue-50 to-purple-50">
      
      <div className="w-full max-w-xl">
        {/* Header Logo */}
        <div className="text-center mb-10">
          <div className="inline-block p-4 bg-white rounded-full shadow-lg mb-4">
             <BookHeart size={48} className="text-brand-pink" />
          </div>
          <h1 className="font-display text-5xl md:text-6xl text-brand-purple mb-2">
            Bible<span className="text-brand-blue">Kids</span>
          </h1>
          <p className="text-gray-500 text-lg">Histórias e Jogos Bíblicos para Imprimir</p>
        </div>

        {/* Input Card */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border-b-8 border-brand-blue transform transition-all hover:scale-[1.01]">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Theme Input */}
            <div>
              <label htmlFor="theme" className="block text-gray-700 font-bold mb-2 ml-1 text-lg">
                Qual história ou personagem?
              </label>
              <input
                type="text"
                id="theme"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="Ex: A Arca de Noé, Daniel na Cova..."
                className="w-full px-6 py-4 rounded-2xl bg-gray-50 border-2 border-gray-100 focus:border-brand-blue focus:ring-4 focus:ring-blue-100 outline-none transition-all text-lg placeholder-gray-400"
                disabled={loading}
              />
            </div>

            {/* Difficulty Selection */}
            <div>
              <label className="block text-gray-700 font-bold mb-3 ml-1 text-lg">
                Escolha o Nível:
              </label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setDifficulty('easy')}
                  className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                    difficulty === 'easy' 
                      ? 'border-brand-green bg-green-50 text-brand-green ring-2 ring-green-200' 
                      : 'border-gray-100 hover:border-brand-green/50 text-gray-500'
                  }`}
                >
                  <Baby size={24} />
                  <span className="font-bold text-sm">Fácil</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDifficulty('medium')}
                  className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                    difficulty === 'medium' 
                      ? 'border-brand-yellow bg-yellow-50 text-yellow-600 ring-2 ring-yellow-200' 
                      : 'border-gray-100 hover:border-brand-yellow/50 text-gray-500'
                  }`}
                >
                  <BookOpen size={24} />
                  <span className="font-bold text-sm">Médio</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDifficulty('hard')}
                  className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                    difficulty === 'hard' 
                      ? 'border-brand-purple bg-purple-50 text-brand-purple ring-2 ring-purple-200' 
                      : 'border-gray-100 hover:border-brand-purple/50 text-gray-500'
                  }`}
                >
                  <GraduationCap size={24} />
                  <span className="font-bold text-sm">Difícil</span>
                </button>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm text-center font-semibold">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !theme.trim()}
              className="w-full bg-brand-blue hover:bg-blue-400 text-white font-display font-bold text-xl py-4 rounded-2xl shadow-lg shadow-blue-200 transition-all transform hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 mt-4"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" />
                  Gerando Atividades...
                </>
              ) : (
                <>
                  <Sparkles className="fill-current" />
                  Criar Atividades
                </>
              )}
            </button>
          </form>
        </div>

        {/* Features Pills */}
        <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm text-gray-500 font-semibold">
            <div className="flex items-center gap-1.5 px-3 py-1 bg-white/60 rounded-full">
                <Baby size={16} className="text-brand-green" /> 
                <span>Adaptável</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-white/60 rounded-full">
                <BookOpen size={16} className="text-brand-purple" /> 
                <span>Histórias</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-white/60 rounded-full">
                <Sparkles size={16} className="text-brand-pink" /> 
                <span>Desenhos IA</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default App;