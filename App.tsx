
import React, { useState } from 'react';
import { UserPreferences, RecommendationResponse, RecommendationType } from './types';
import { fetchRecommendations } from './services/geminiService';
import PreferenceForm from './components/PreferenceForm';
import RecommendationCard from './components/RecommendationCard';
import { Icons } from './constants';

const App: React.FC = () => {
  const [preferences, setPreferences] = useState<UserPreferences>({
    genres: [],
    moods: [],
    favorites: '',
    format: 'both'
  });
  const [recommendations, setRecommendations] = useState<RecommendationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'books' | 'dramas'>('all');

  const handleGenerate = async () => {
    if (preferences.genres.length === 0 && preferences.moods.length === 0) {
      setError("Please select at least one genre or mood.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const results = await fetchRecommendations(preferences);
      setRecommendations(results);
      
      if (preferences.format === 'books') setActiveFilter('books');
      else if (preferences.format === 'dramas') setActiveFilter('dramas');
      else setActiveFilter('all');

      setTimeout(() => {
        const element = document.getElementById('results-section');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } catch (err: any) {
      setError(err.message || 'Something went wrong while fetching recommendations.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setRecommendations(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showBooks = activeFilter === 'all' || activeFilter === 'books';
  const showDramas = activeFilter === 'all' || activeFilter === 'dramas';

  return (
    <div className="min-h-screen pb-20 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Hero Header */}
      <header className="relative pt-20 pb-24 px-6 overflow-hidden bg-slate-900">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-0 -left-10 w-96 h-96 bg-indigo-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 -right-10 w-96 h-96 bg-rose-500 rounded-full blur-3xl"></div>
        </div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center justify-center p-3 bg-white/10 backdrop-blur-md rounded-2xl mb-6 text-white border border-white/20">
            <Icons.Magic />
          </div>
          <h1 className="text-5xl md:text-7xl font-serif text-white mb-6 tracking-tight">
            Discover Your Next <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-rose-400">Great Story</span>
          </h1>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            MuseAI uses advanced artificial intelligence to analyze your unique taste and curate a personal library of books and dramas you'll actually love.
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 -mt-16 relative z-20">
        {!recommendations ? (
          <PreferenceForm 
            preferences={preferences} 
            setPreferences={setPreferences} 
            onSubmit={handleGenerate}
            isLoading={isLoading}
          />
        ) : (
          <div id="results-section" className="space-y-12 animate-fade-in">
            {/* Results Toolbar */}
            <div className="bg-white/80 backdrop-blur shadow-lg border border-slate-100 rounded-2xl p-4 sticky top-4 z-30 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex bg-slate-100 p-1 rounded-xl">
                <button 
                  onClick={() => setActiveFilter('all')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeFilter === 'all' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  All
                </button>
                <button 
                  onClick={() => setActiveFilter('books')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeFilter === 'books' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Books
                </button>
                <button 
                  onClick={() => setActiveFilter('dramas')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeFilter === 'dramas' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Dramas
                </button>
              </div>
              
              <button 
                onClick={handleReset}
                className="flex items-center gap-2 px-6 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
              >
                <Icons.Refresh />
                Refine Taste
              </button>
            </div>

            {/* Books Section */}
            {showBooks && recommendations.books.length > 0 && (
              <section>
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2 bg-indigo-600 text-white rounded-lg">
                    <Icons.Book />
                  </div>
                  <h2 className="text-3xl font-serif text-slate-900">Recommended Books</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {recommendations.books.map((book, idx) => (
                    <RecommendationCard key={`book-${idx}`} item={book} type={RecommendationType.BOOK} />
                  ))}
                </div>
              </section>
            )}

            {/* Dramas Section */}
            {showDramas && recommendations.dramas.length > 0 && (
              <section>
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2 bg-rose-600 text-white rounded-lg">
                    <Icons.Tv />
                  </div>
                  <h2 className="text-3xl font-serif text-slate-900">Must-Watch Dramas</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {recommendations.dramas.map((drama, idx) => (
                    <RecommendationCard key={`drama-${idx}`} item={drama} type={RecommendationType.DRAMA} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="max-w-4xl mx-auto mt-10 p-6 bg-rose-50 border border-rose-200 text-rose-600 rounded-2xl text-center shadow-lg animate-fade-in">
            <h3 className="text-xl font-bold mb-2">Oops! Something went wrong</h3>
            <p className="mb-6 opacity-80">{error}</p>
            <button 
              onClick={() => setError(null)}
              className="px-6 py-2 bg-rose-600 text-white rounded-xl font-bold hover:bg-rose-700 transition-colors"
            >
              Dismiss
            </button>
          </div>
        )}
      </main>

      <footer className="mt-20 py-10 border-t border-slate-100 text-center">
        <p className="text-slate-400 text-sm">
          MuseAI Matchmaker • Powered by Gemini Intelligence
        </p>
      </footer>
    </div>
  );
};

export default App;
