
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Sparkles, 
  Plus, 
  Image as ImageIcon, 
  LayoutDashboard, 
  History, 
  Settings,
  Zap,
  CheckCircle2,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { AdTone, AdPlatform, GeneratedAd } from './types';
import { generateAdCopy, generateProductVisual } from './services/gemini';
import AdCard from './components/AdCard';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'create' | 'history'>('create');
  const [loading, setLoading] = useState(false);
  const [generatedAds, setGeneratedAds] = useState<GeneratedAd[]>([]);
  
  // Form State
  const [productName, setProductName] = useState('');
  const [description, setDescription] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [tone, setTone] = useState<AdTone>(AdTone.CREATIVE);
  const [platform, setPlatform] = useState<AdPlatform>(AdPlatform.FACEBOOK);
  const [imageFile, setImageFile] = useState<string | null>(null);

  // Load history from local storage
  useEffect(() => {
    const saved = localStorage.getItem('adgen_history');
    if (saved) {
      try {
        setGeneratedAds(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to local storage
  useEffect(() => {
    localStorage.setItem('adgen_history', JSON.stringify(generatedAds));
  }, [generatedAds]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageFile(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName || !description) return;

    setLoading(true);
    try {
      // 1. Generate Copy
      const copy = await generateAdCopy(productName, description, targetAudience, tone, platform);
      
      // 2. Generate/Enhance Image
      const imageUrl = await generateProductVisual(productName, description, imageFile || undefined);

      const newAd: GeneratedAd = {
        id: Date.now().toString(),
        productName,
        platform,
        tone,
        copy,
        imageUrl,
        createdAt: Date.now()
      };

      setGeneratedAds(prev => [newAd, ...prev]);
      setActiveTab('history');
      // Reset Form
      setProductName('');
      setDescription('');
      setTargetAudience('');
      setImageFile(null);
    } catch (err) {
      console.error(err);
      alert('เกิดข้อผิดพลาดในการสร้างโฆษณา กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  const deleteAd = (id: string) => {
    setGeneratedAds(prev => prev.filter(ad => ad.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Sidebar - Desktop Only */}
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-6 flex md:flex-col shrink-0 sticky top-0 md:h-screen z-20 overflow-x-auto gap-4 md:gap-0">
        <div className="flex items-center gap-3 mb-0 md:mb-10 shrink-0">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
            <Sparkles size={24} />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            AdGen AI
          </h1>
        </div>

        <nav className="flex flex-row md:flex-col gap-2 w-full">
          <button 
            onClick={() => setActiveTab('create')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all whitespace-nowrap ${
              activeTab === 'create' 
              ? 'bg-indigo-50 text-indigo-600 font-semibold' 
              : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Plus size={20} />
            <span>สร้างโฆษณา</span>
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all whitespace-nowrap ${
              activeTab === 'history' 
              ? 'bg-indigo-50 text-indigo-600 font-semibold' 
              : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <History size={20} />
            <span>ประวัติการสร้าง</span>
          </button>
          <div className="mt-auto hidden md:block pt-6 border-t border-slate-100">
             <button className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50 w-full transition-all">
              <Settings size={20} />
              <span>ตั้งค่า</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-10 overflow-y-auto max-w-6xl mx-auto w-full">
        {activeTab === 'create' ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="space-y-2">
              <h2 className="text-3xl font-bold text-slate-900">สร้างโฆษณาใหม่</h2>
              <p className="text-slate-500">ใส่รายละเอียดสินค้าเพื่อให้ AI ช่วยออกแบบคอนเทนต์ที่โดนใจลูกค้า</p>
            </header>

            <form onSubmit={handleCreateAd} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">ชื่อสินค้า *</label>
                      <input 
                        required
                        type="text" 
                        value={productName}
                        onChange={(e) => setProductName(e.target.value)}
                        placeholder="เช่น ครีมบำรุงผิวสูตรออร์แกนิก"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">กลุ่มเป้าหมาย</label>
                      <input 
                        type="text" 
                        value={targetAudience}
                        onChange={(e) => setTargetAudience(e.target.value)}
                        placeholder="เช่น วัยทำงานช่วงอายุ 25-40 ปี"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">รายละเอียดสินค้า *</label>
                    <textarea 
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={4}
                      placeholder="บอกจุดเด่น สรรพคุณ หรือโปรโมชั่นพิเศษ..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">แพลตฟอร์ม</label>
                      <select 
                        value={platform}
                        onChange={(e) => setPlatform(e.target.value as AdPlatform)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none appearance-none bg-white"
                      >
                        {Object.values(AdPlatform).map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">โทนเสียงของโฆษณา</label>
                      <select 
                        value={tone}
                        onChange={(e) => setTone(e.target.value as AdTone)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none appearance-none bg-white"
                      >
                        {Object.values(AdTone).map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Media Upload Section */}
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                    <ImageIcon size={18} className="text-indigo-600" />
                    รูปภาพสินค้า (ทางเลือก)
                  </h3>
                  
                  <div className={`relative border-2 border-dashed rounded-xl transition-all ${imageFile ? 'border-indigo-200 bg-indigo-50/30' : 'border-slate-200 hover:border-indigo-300'}`}>
                    {imageFile ? (
                      <div className="p-2">
                        <img src={imageFile} alt="Preview" className="w-full h-48 object-cover rounded-lg" />
                        <button 
                          type="button"
                          onClick={() => setImageFile(null)}
                          className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-md text-slate-500 hover:text-red-500"
                        >
                          <Plus className="rotate-45" size={20} />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center h-48 cursor-pointer p-4 text-center">
                        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-3">
                          <Plus size={24} />
                        </div>
                        <span className="text-sm font-medium text-slate-600">อัปโหลดรูปภาพ</span>
                        <span className="text-xs text-slate-400 mt-1">AI จะช่วยปรับปรุงพื้นหลังให้สวยงามขึ้น</span>
                        <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                      </label>
                    )}
                  </div>
                </div>

                <button 
                  disabled={loading}
                  type="submit"
                  className="w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white rounded-xl font-bold text-lg shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-3"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" size={24} />
                      <span>กำลังสร้างโฆษณา...</span>
                    </>
                  ) : (
                    <>
                      <Zap size={24} fill="currentColor" />
                      <span>สร้างโฆษณาด้วย AI</span>
                    </>
                  )}
                </button>

                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex gap-3">
                  <AlertCircle size={20} className="text-blue-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-700 leading-relaxed">
                    AI จะสร้างเนื้อหาและรูปภาพให้สอดคล้องกันตามข้อมูลที่คุณให้ เพื่อประสิทธิภาพสูงสุด โปรดระบุข้อมูลสินค้าให้ชัดเจน
                  </p>
                </div>
              </div>
            </form>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold text-slate-900">คลังโฆษณาของคุณ</h2>
                <p className="text-slate-500">รวบรวมไอเดียและผลงานที่คุณเคยสร้างไว้</p>
              </div>
              <button 
                onClick={() => setActiveTab('create')}
                className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-xl font-semibold text-slate-700 hover:bg-slate-50 transition-all"
              >
                <Plus size={18} />
                สร้างเพิ่ม
              </button>
            </header>

            {generatedAds.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {generatedAds.map(ad => (
                  <AdCard key={ad.id} ad={ad} onDelete={deleteAd} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-300 mb-2">
                  <LayoutDashboard size={40} />
                </div>
                <h3 className="text-xl font-semibold text-slate-800">ยังไม่มีโฆษณาที่สร้างไว้</h3>
                <p className="text-slate-500 max-w-xs">
                  เริ่มต้นสร้างโฆษณาชิ้นแรกของคุณง่ายๆ เพียงไม่กี่คลิกด้วยพลังของ Gemini AI
                </p>
                <button 
                  onClick={() => setActiveTab('create')}
                  className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100"
                >
                  เริ่มสร้างทันที
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
