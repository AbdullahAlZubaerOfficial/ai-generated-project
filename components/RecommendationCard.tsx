
import React from 'react';
import { StoryRecommendation, RecommendationType } from '../types';
import { Icons } from '../constants';

interface RecommendationCardProps {
  item: StoryRecommendation;
  type: RecommendationType;
}

const RecommendationCard: React.FC<RecommendationCardProps> = ({ item, type }) => {
  // Use unique placeholder based on title
  const imageUrl = `https://picsum.photos/seed/${encodeURIComponent(item.title)}/600/400`;

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow border border-slate-100 flex flex-col h-full animate-fade-in">
      <div className="relative h-48 w-full group overflow-hidden">
        <img src={imageUrl} alt={item.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
        <div className="absolute top-4 left-4">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1 shadow-lg ${
            type === RecommendationType.BOOK ? 'bg-indigo-600 text-white' : 'bg-rose-600 text-white'
          }`}>
            {type === RecommendationType.BOOK ? <Icons.Book /> : <Icons.Tv />}
            {type === RecommendationType.BOOK ? 'Book' : 'Drama'}
          </span>
        </div>
        <div className="absolute bottom-4 right-4">
          <div className="bg-white/90 backdrop-blur px-3 py-1 rounded-lg text-sm font-bold text-indigo-900 flex items-center gap-1">
            <Icons.Star /> {item.matchScore}% Match
          </div>
        </div>
      </div>

      <div className="p-6 flex flex-col flex-grow">
        <div className="mb-4">
          <h3 className="text-xl font-bold text-slate-900 leading-tight mb-1">{item.title}</h3>
          <p className="text-slate-500 text-sm italic">By {item.creator}</p>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {item.genre.slice(0, 3).map(g => (
            <span key={g} className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded uppercase">{g}</span>
          ))}
        </div>

        <p className="text-slate-600 text-sm line-clamp-3 mb-6 flex-grow">
          {item.description}
        </p>

        <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100/50">
          <h4 className="text-xs font-bold text-indigo-700 uppercase mb-2">Why you'll love it</h4>
          <p className="text-slate-700 text-sm leading-relaxed">
            {item.reason}
          </p>
        </div>
      </div>
    </div>
  );
};

export default RecommendationCard;
