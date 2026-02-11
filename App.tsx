import React, { useState, useEffect } from 'react';
import { Layout, LayoutDashboard, List, MessageSquare, Settings, RefreshCw, Database, AlertCircle, Archive } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { LeadTable } from './components/LeadTable';
import { LeadActionModal } from './components/LeadActionModal';
import { MOCK_LEADS } from './constants';
import { Lead, LeadStatus, PracticeArea } from './types';
import { chatWithLeadsData } from './services/geminiService';
import { fetchLeadsFromSheet } from './services/googleSheetService';

enum ViewMode {
  DASHBOARD = 'dashboard',
  LEADS = 'leads',
  ARCHIVE = 'archive',
  CHAT = 'chat'
}

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>(ViewMode.DASHBOARD);
  const [leads, setLeads] = useState<Lead[]>(MOCK_LEADS);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');
  const [syncError, setSyncError] = useState<string | null>(null);
  
  // Chat State
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Load Data function
  const loadLeads = async () => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const sheetLeads = await fetchLeadsFromSheet();
      if (sheetLeads.length > 0) {
        // We need to merge sheet leads with existing local state (like tags and archive status)
        // because sheet doesn't hold that data yet (unless we write back, which we don't)
        // For this demo, we will prefer local edits if ID matches, or just overwrite if it's simpler.
        // To keep it simple but functional: We will just load them. 
        // In a real app, you'd sync by ID. Here we might lose 'isArchived' on refresh if we strictly overwrite.
        // Let's try to preserve local state by ID matching.
        
        setLeads(prevLeads => {
            const newLeadsMap = new Map(sheetLeads.map(l => [l.name + l.phone, l])); // Composite key attempt
            
            // Just replace for now to ensure we get new sheet data
            // But we want to simulate persistence of tags
            const merged = sheetLeads.map(newLead => {
                const existing = prevLeads.find(p => p.name === newLead.name && p.phone === newLead.phone);
                if (existing) {
                    return { ...newLead, tags: existing.tags, isArchived: existing.isArchived };
                }
                return newLead;
            });
            return merged.length > 0 ? merged : sheetLeads;
        });

        setLastSyncTime(new Date().toLocaleTimeString('he-IL'));
      } else {
        if (leads.length === 0) setLeads(MOCK_LEADS);
        console.warn("Sheet returned 0 leads");
      }
    } catch (err) {
      console.error("Sync failed", err);
      setSyncError("שגיאה בסנכרון");
    } finally {
      setIsSyncing(false);
    }
  };

  // Initial Load & Auto Poll
  useEffect(() => {
    loadLeads();
    const interval = setInterval(loadLeads, 60000); // Sync every minute
    return () => clearInterval(interval);
  }, []);

  const handleUpdateLead = (updatedLead: Lead) => {
    setLeads(prev => prev.map(l => l.id === updatedLead.id ? updatedLead : l));
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsChatLoading(true);

    const answer = await chatWithLeadsData(userMsg, leads);
    
    setChatHistory(prev => [...prev, { role: 'ai', text: answer }]);
    setIsChatLoading(false);
  };

  // Filter leads based on view
  const activeLeads = leads.filter(l => !l.isArchived);
  const archivedLeads = leads.filter(l => l.isArchived);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden text-right">
      
      {/* Sidebar */}
      <aside className="w-64 bg-secondary-900 text-white hidden md:flex flex-col shadow-xl z-10">
        <div className="p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Layout size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Legali AI</h1>
              <p className="text-xs text-gray-400">מערכת ניהול חכמה</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <button 
            onClick={() => setView(ViewMode.DASHBOARD)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${view === ViewMode.DASHBOARD ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <LayoutDashboard size={20} />
            <span className="font-medium">לוח בקרה</span>
          </button>

          <button 
            onClick={() => setView(ViewMode.LEADS)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${view === ViewMode.LEADS ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <List size={20} />
            <span className="font-medium">ניהול לידים</span>
          </button>

          <button 
            onClick={() => setView(ViewMode.ARCHIVE)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${view === ViewMode.ARCHIVE ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <Archive size={20} />
            <span className="font-medium">ארכיון</span>
          </button>

          <button 
            onClick={() => setView(ViewMode.CHAT)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${view === ViewMode.CHAT ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <MessageSquare size={20} />
            <span className="font-medium">שאל את הנתונים</span>
          </button>
        </nav>

        <div className="p-4 border-t border-gray-700">
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-colors ${syncError ? 'bg-red-900/20 border-red-800 text-red-200' : 'bg-white/5 border-white/10 text-gray-400'}`}>
            {syncError ? (
               <AlertCircle size={16} className="text-red-400" />
            ) : (
               <div className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-yellow-400 animate-pulse' : 'bg-green-500'}`} />
            )}
            <div className="flex flex-col">
              <span className="text-xs font-medium">
                {syncError ? 'שגיאת סנכרון' : (isSyncing ? 'מסנכרן כעת...' : 'Google Sheets')}
              </span>
              {lastSyncTime && !isSyncing && !syncError && (
                <span className="text-[10px] opacity-70">עודכן ב-{lastSyncTime}</span>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header */}
        <header className="md:hidden bg-secondary-900 text-white p-4 flex justify-between items-center">
          <h1 className="font-bold">Legali AI</h1>
          <button className="text-gray-300"><List size={24} /></button>
        </header>

        {/* Top Bar (Desktop) */}
        <div className="hidden md:flex justify-between items-center p-6 border-b border-gray-200 bg-white">
          <h2 className="text-2xl font-bold text-gray-800">
            {view === ViewMode.DASHBOARD && 'סקירה כללית'}
            {view === ViewMode.LEADS && 'טבלת לידים'}
            {view === ViewMode.ARCHIVE && 'ארכיון תיקים סגורים'}
            {view === ViewMode.CHAT && 'עוזר אישי AI'}
          </h2>
          <div className="flex items-center gap-4">
             <button 
                onClick={loadLeads}
                disabled={isSyncing}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 transition-colors disabled:opacity-50"
             >
                <RefreshCw size={16} className={isSyncing ? 'animate-spin' : ''}/>
                {isSyncing ? 'טוען נתונים...' : 'סנכרן נתונים ידנית'}
             </button>
             <div className="w-px h-6 bg-gray-200" />
             <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">
                  JD
                </div>
                <span className="text-sm font-medium text-gray-700">עו"ד כהן</span>
             </div>
          </div>
        </div>

        {/* View Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {view === ViewMode.DASHBOARD && <Dashboard leads={activeLeads} />}
          
          {view === ViewMode.LEADS && (
            <LeadTable 
              leads={activeLeads} 
              onLeadClick={setSelectedLead} 
            />
          )}

          {view === ViewMode.ARCHIVE && (
            <LeadTable 
              leads={archivedLeads} 
              onLeadClick={setSelectedLead}
              isArchiveView={true}
            />
          )}

          {view === ViewMode.CHAT && (
             <div className="h-full flex flex-col max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
               <div className="bg-blue-50 p-4 border-b border-blue-100">
                  <div className="flex items-center gap-3 text-blue-800">
                    <Database size={20} />
                    <p className="text-sm font-medium">אני מחובר למסד הנתונים שלך (Google Sheets). שאל אותי כל דבר.</p>
                  </div>
               </div>
               
               <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {chatHistory.length === 0 && (
                    <div className="text-center text-gray-400 mt-12">
                      <MessageSquare size={48} className="mx-auto mb-4 opacity-20" />
                      <p>נסה לשאול: "כמה לידים חדשים יש השבוע?" או "מה סכום התיקים הפליליים?"</p>
                    </div>
                  )}
                  {chatHistory.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-[80%] p-4 rounded-2xl ${msg.role === 'user' ? 'bg-gray-100 text-gray-800 rounded-tr-none' : 'bg-blue-600 text-white rounded-tl-none shadow-md'}`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {isChatLoading && (
                    <div className="flex justify-end">
                      <div className="bg-blue-600/10 p-4 rounded-2xl rounded-tl-none">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-75" />
                          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-150" />
                        </div>
                      </div>
                    </div>
                  )}
               </div>

               <form onSubmit={handleChatSubmit} className="p-4 bg-gray-50 border-t border-gray-200 flex gap-2">
                 <input 
                    type="text" 
                    className="flex-1 p-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                    placeholder="הקלד את השאלה שלך כאן..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                 />
                 <button 
                    type="submit" 
                    disabled={isChatLoading || !chatInput.trim()}
                    className="bg-blue-600 text-white px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                 >
                   שלח
                 </button>
               </form>
             </div>
          )}
        </div>
      </main>

      {/* Modal */}
      {selectedLead && (
        <LeadActionModal 
          lead={selectedLead} 
          onClose={() => setSelectedLead(null)}
          onUpdateLead={handleUpdateLead}
        />
      )}
    </div>
  );
};

export default App;