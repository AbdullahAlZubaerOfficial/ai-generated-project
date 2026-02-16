
import React from 'react';
import { UserPreferences } from '../types';
import { GENRES, MOODS, Icons } from '../constants';

interface PreferenceFormProps {
  preferences: UserPreferences;
  setPreferences: React.Dispatch<React.SetStateAction<UserPreferences>>;
  onSubmit: () => void;
  isLoading: boolean;
}

const PreferenceForm: React.FC<PreferenceFormProps> = ({ preferences, setPreferences, onSubmit, isLoading }) => {
  const toggleGenre = (genre: string) => {
    setPreferences(prev => ({
      ...prev,
      genres: prev.genres.includes(genre) 
        ? prev.genres.filter(g => g !== genre) 
        : [...prev.genres, genre]
    }));
  };

  const toggleMood = (mood: string) => {
    setPreferences(prev => ({
      ...prev,
      moods: prev.moods.includes(mood) 
        ? prev.moods.filter(m => m !== mood) 
        : [...prev.moods, mood]
    }));
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl p-8 max-w-4xl mx-auto border border-slate-100">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-serif text-slate-900 mb-2">What's your vibe today?</h2>
        <p className="text-slate-500">Select your favorite genres and the mood you're in for better results.</p>
      </div>

      <div className="space-y-8">
        {/* Genres */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
            <span className="p-1 bg-indigo-100 text-indigo-600 rounded">
              <Icons.Magic />
            </span>
            Favorite Genres
          </label>
          <div className="flex flex-wrap gap-2">
            {GENRES.map(genre => (
              <button
                key={genre}
                onClick={() => toggleGenre(genre)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  preferences.genres.includes(genre)
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>

        {/* Moods */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
             <span className="p-1 bg-amber-100 text-amber-600 rounded">
              <Icons.Star />
            </span>
            Current Mood
          </label>
          <div className="flex flex-wrap gap-2">
            {MOODS.map(mood => (
              <button
                key={mood}
                onClick={() => toggleMood(mood)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  preferences.moods.includes(mood)
                    ? 'bg-amber-500 text-white shadow-lg shadow-amber-200'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {mood}
              </button>
            ))}
          </div>
        </div>

        {/* Favorites Text Input */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-4">
            Tell us some stories you already love (optional)
          </label>
          <textarea
            value={preferences.favorites}
            onChange={(e) => setPreferences(prev => ({ ...prev, favorites: e.target.value }))}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all min-h-[100px]"
            placeholder="e.g., Inception, The Great Gatsby, Kingdom..."
          />
        </div>

        {/* Format Select */}
        <div className="flex justify-center gap-4">
          <button
            onClick={() => setPreferences(prev => ({ ...prev, format: 'both' }))}
            className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all ${
              preferences.format === 'both' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-100 text-slate-400'
            }`}
          >
            <Icons.Magic /> Both
          </button>
          <button
            onClick={() => setPreferences(prev => ({ ...prev, format: 'books' }))}
            className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all ${
              preferences.format === 'books' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-100 text-slate-400'
            }`}
          >
            <Icons.Book /> Books
          </button>
          <button
            onClick={() => setPreferences(prev => ({ ...prev, format: 'dramas' }))}
            className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all ${
              preferences.format === 'dramas' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-100 text-slate-400'
            }`}
          >
            <Icons.Tv /> Dramas
          </button>
        </div>

        <button
          onClick={onSubmit}
          disabled={isLoading || (preferences.genres.length === 0 && preferences.moods.length === 0)}
          className={`w-full py-4 rounded-xl font-bold text-lg shadow-xl transition-all flex items-center justify-center gap-3 ${
            isLoading || (preferences.genres.length === 0 && preferences.moods.length === 0)
              ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:opacity-90 active:scale-95'
          }`}
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Brewing Recommendations...
            </div>
          ) : (
            <>
              Generate My List
              <Icons.Magic />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default PreferenceForm;
