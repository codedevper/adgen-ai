
import React from 'react';
import { GeneratedAd } from '../types';
import { Share2, Copy, Download, Trash2, Calendar } from 'lucide-react';

interface AdCardProps {
  ad: GeneratedAd;
  onDelete: (id: string) => void;
}

const AdCard: React.FC<AdCardProps> = ({ ad, onDelete }) => {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('คัดลอกลงคลิปบอร์ดแล้ว!');
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow">
      <div className="relative aspect-video bg-slate-200">
        {ad.imageUrl ? (
          <img src={ad.imageUrl} alt={ad.productName} className="w-full h-full object-cover" />
        ) : (
          <div className="flex items-center justify-center h-full text-slate-400">
            ไม่มีรูปภาพ
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="px-2 py-1 bg-white/90 backdrop-blur rounded text-xs font-semibold text-indigo-600 shadow-sm">
            {ad.platform}
          </span>
          <span className="px-2 py-1 bg-white/90 backdrop-blur rounded text-xs font-medium text-slate-600 shadow-sm">
            {ad.tone.split(' ')[0]}
          </span>
        </div>
      </div>

      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-slate-800 line-clamp-1">{ad.copy.headline}</h3>
          <button 
            onClick={() => onDelete(ad.id)}
            className="text-slate-400 hover:text-red-500 transition-colors"
          >
            <Trash2 size={18} />
          </button>
        </div>
        
        <p className="text-slate-600 text-sm mb-4 line-clamp-3 h-[4.5rem]">
          {ad.copy.body}
        </p>

        <div className="flex flex-wrap gap-1 mb-4">
          {ad.copy.hashtags.map((tag, idx) => (
            <span key={idx} className="text-xs text-indigo-500 font-medium">#{tag}</span>
          ))}
        </div>

        <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-400 text-xs">
            <Calendar size={14} />
            {new Date(ad.createdAt).toLocaleDateString('th-TH')}
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => copyToClipboard(`${ad.copy.headline}\n\n${ad.copy.body}\n\n${ad.copy.cta}\n\n${ad.copy.hashtags.map(t => '#' + t).join(' ')}`)}
              className="p-2 hover:bg-slate-50 rounded-lg text-slate-600 transition-colors"
              title="คัดลอกข้อความ"
            >
              <Copy size={18} />
            </button>
            <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-600 transition-colors">
              <Share2 size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdCard;
