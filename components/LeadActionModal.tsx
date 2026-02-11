import React, { useState, useRef } from 'react';
import { Lead, LeadStatus, LeadFile, PracticeArea, AVAILABLE_TAGS, LeadTag } from '../types';
import { X, Mail, Send, FileText, Upload, Trash2, Edit3, Save, Paperclip, Calendar, MapPin, Phone, Archive, ArchiveRestore, Tag, Clock, MessageCircle } from 'lucide-react';
import { draftResponseWithGemini } from '../services/geminiService';

interface LeadActionModalProps {
  lead: Lead | null;
  onClose: () => void;
  onUpdateLead: (updatedLead: Lead) => void;
}

export const LeadActionModal: React.FC<LeadActionModalProps> = ({ lead, onClose, onUpdateLead }) => {
  const [activeTab, setActiveTab] = useState<'details' | 'files' | 'response'>('details');
  const [draftEmail, setDraftEmail] = useState<string>('');
  const [isDrafting, setIsDrafting] = useState(false);
  
  // Edit Mode State
  const [editedLead, setEditedLead] = useState<Lead | null>(null);
  
  // File Upload State
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (lead) {
        setEditedLead({ ...lead });
        setDraftEmail('');
        setActiveTab('details');
    }
  }, [lead]);

  if (!lead || !editedLead) return null;

  // Handle Input Changes
  const handleInputChange = (field: keyof Lead, value: any) => {
    setEditedLead(prev => prev ? { ...prev, [field]: value } : null);
  };

  const toggleTag = (tag: LeadTag) => {
    if (!editedLead) return;
    const currentTags = editedLead.tags || [];
    let newTags;
    if (currentTags.includes(tag)) {
      newTags = currentTags.filter(t => t !== tag);
    } else {
      newTags = [...currentTags, tag];
    }
    setEditedLead({ ...editedLead, tags: newTags });
  };

  const saveChanges = () => {
    if (editedLead) {
        onUpdateLead(editedLead);
        onClose();
    }
  };

  const toggleArchive = () => {
      if (editedLead) {
          const updated = { ...editedLead, isArchived: !editedLead.isArchived };
          setEditedLead(updated);
          onUpdateLead(updated); // Save immediately
          // Don't close immediately so user can see it changed
      }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        const file = e.target.files[0];
        const newFile: LeadFile = {
            name: file.name,
            type: file.type,
            size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
            date: new Date().toLocaleDateString('he-IL')
        };
        
        const updatedFiles = [...(editedLead.files || []), newFile];
        const updatedLead = { ...editedLead, files: updatedFiles };
        
        setEditedLead(updatedLead);
        onUpdateLead(updatedLead); // Save immediately
    }
  };

  const removeFile = (index: number) => {
      const updatedFiles = editedLead.files.filter((_, i) => i !== index);
      const updatedLead = { ...editedLead, files: updatedFiles };
      setEditedLead(updatedLead);
      onUpdateLead(updatedLead);
  };

  const handleDraftResponse = async () => {
    setIsDrafting(true);
    const draft = await draftResponseWithGemini(editedLead);
    setDraftEmail(draft);
    setIsDrafting(false);
  };

  const handleWhatsAppClick = (phoneNumber: string, message: string) => {
    if (!phoneNumber) return;
    let cleanPhone = phoneNumber.replace(/\D/g, '');
    if (cleanPhone.startsWith('0')) {
        cleanPhone = '972' + cleanPhone.substring(1);
    }
    const text = encodeURIComponent(message);
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
  };

  const handleMeetingConfirmationWhatsApp = () => {
      if (!editedLead || !editedLead.meetingDate) return;
      const { name, phone } = editedLead;

      const meetingTime = new Date(editedLead.meetingDate);
      const formattedDate = meetingTime.toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const formattedTime = meetingTime.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });

      const message = `שלום ${name}, נקבעה לנו פגישה בתאריך ${formattedDate} בשעה ${formattedTime}. נשמח לאישורך.`;
      handleWhatsAppClick(phone, message);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className={`p-6 flex justify-between items-start transition-colors ${editedLead.isArchived ? 'bg-gray-800' : 'bg-secondary-900'} text-white`}>
          <div className="w-full">
            <div className="flex items-center gap-3 mb-2">
                <input 
                    type="text" 
                    value={editedLead.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="bg-transparent text-xl font-bold text-white border-b border-white/20 focus:border-white focus:outline-none w-full max-w-md"
                />
                {editedLead.isArchived && (
                    <span className="bg-gray-600 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                        <Archive size={12} /> ארכיון
                    </span>
                )}
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-300">
                <div className="flex items-center gap-1 opacity-70">
                    <MapPin size={14} />
                    <span>{editedLead.city}</span>
                </div>
                <div className="flex items-center gap-1 opacity-70">
                    <Calendar size={14} />
                    <span>{editedLead.date}</span>
                </div>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('details')}
            className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors relative
              ${activeTab === 'details' ? 'text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <Edit3 size={18} />
            פרטי תיק
            {activeTab === 'details' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600" />}
          </button>
          <button
            onClick={() => setActiveTab('files')}
            className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors relative
              ${activeTab === 'files' ? 'text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <Paperclip size={18} />
            מסמכים ({editedLead.files?.length || 0})
            {activeTab === 'files' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600" />}
          </button>
          <button
            onClick={() => setActiveTab('response')}
            className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors relative
              ${activeTab === 'response' ? 'text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <Mail size={18} />
            תכתובת
            {activeTab === 'response' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600" />}
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 bg-gray-50">
          
          {/* --- DETAILS TAB --- */}
          {activeTab === 'details' && (
            <div className="space-y-6">
              
              {/* Main Fields Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Phone 1 */}
                  <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">טלפון ראשי</label>
                      <div className="flex items-center gap-2">
                        <input 
                          type="text" 
                          value={editedLead.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all font-medium"
                        />
                        <button 
                            onClick={() => handleWhatsAppClick(editedLead.phone, `שלום ${editedLead.name}, מדבר מעורך הדין...`)}
                            className="p-2.5 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors flex-shrink-0"
                            title="שלח הודעת WhatsApp"
                        >
                            <MessageCircle size={20} />
                        </button>
                      </div>
                  </div>
                  
                  {/* Phone 2 */}
                  <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">טלפון נוסף</label>
                      <div className="flex items-center gap-2">
                        <input 
                          type="text" 
                          value={editedLead.secondaryPhone || ''}
                          onChange={(e) => handleInputChange('secondaryPhone', e.target.value)}
                          placeholder="אין מספר נוסף"
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all"
                        />
                        {editedLead.secondaryPhone && (
                            <button 
                                onClick={() => handleWhatsAppClick(editedLead.secondaryPhone!, `שלום ${editedLead.name}, מדבר מעורך הדין...`)}
                                className="p-2.5 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors flex-shrink-0"
                                title="שלח הודעת WhatsApp"
                            >
                                <MessageCircle size={20} />
                            </button>
                        )}
                      </div>
                  </div>

                  {/* City */}
                  <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">עיר מגורים</label>
                      <input 
                        type="text" 
                        value={editedLead.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all"
                      />
                  </div>

                  {/* Status */}
                  <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">סטטוס</label>
                      <select 
                        value={editedLead.status}
                        onChange={(e) => handleInputChange('status', e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all"
                      >
                          {Object.values(LeadStatus).map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                  </div>

                  {/* Practice Area */}
                  <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">תחום התמחות</label>
                      <select 
                        value={editedLead.practiceArea}
                        onChange={(e) => handleInputChange('practiceArea', e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all"
                      >
                          {Object.values(PracticeArea).map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                  </div>

                   {/* Meeting Scheduler */}
                   <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm border-l-4 border-l-blue-500">
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-2 flex items-center gap-2">
                        <Clock size={14} className="text-blue-500" />
                        קביעת פגישה
                      </label>
                      <div className="flex items-center gap-2">
                        <input 
                          type="datetime-local" 
                          value={editedLead.meetingDate || ''}
                          onChange={(e) => handleInputChange('meetingDate', e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all"
                        />
                        <button 
                            onClick={handleMeetingConfirmationWhatsApp}
                            disabled={!editedLead.meetingDate}
                            className="p-2.5 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                            title="שלח אישור פגישה ב-WhatsApp"
                        >
                            <Send size={20} />
                        </button>
                      </div>
                  </div>
              </div>

              {/* TAGS SECTION */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
                    <Tag size={14} /> תגיות מערכת
                </label>
                <div className="flex flex-wrap gap-2">
                    {AVAILABLE_TAGS.map(tag => {
                        const isSelected = editedLead.tags?.includes(tag);
                        return (
                            <button
                                key={tag}
                                onClick={() => toggleTag(tag)}
                                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all
                                    ${isSelected 
                                        ? 'bg-blue-600 text-white border-blue-600' 
                                        : 'bg-white text-gray-600 border-gray-200 hover:border-blue-400'}`}
                            >
                                {tag}
                            </button>
                        );
                    })}
                </div>
              </div>

              {/* DESCRIPTION SECTION (Styled Light Background) */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm h-full">
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">הערות / פרטי פנייה</label>
                <textarea 
                    value={editedLead.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    className="w-full h-32 bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm text-gray-900 resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all"
                    placeholder="הוסף הערות כאן..."
                />
              </div>

              {/* Actions Footer */}
              <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                  <button
                    onClick={toggleArchive}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${editedLead.isArchived ? 'text-green-600 hover:bg-green-50' : 'text-gray-500 hover:bg-gray-100'}`}
                  >
                      {editedLead.isArchived ? (
                          <>
                            <ArchiveRestore size={18} />
                            שחזר מארכיון
                          </>
                      ) : (
                          <>
                             <Archive size={18} />
                             העבר לארכיון
                          </>
                      )}
                  </button>

                  <button 
                    onClick={saveChanges}
                    className="bg-blue-600 text-white px-8 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 shadow-sm"
                  >
                      <Save size={18} />
                      שמור שינויים
                  </button>
              </div>
            </div>
          )}

          {/* --- FILES TAB --- */}
          {activeTab === 'files' && (
            <div className="space-y-4">
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center text-gray-400 hover:border-blue-500 hover:bg-blue-50 cursor-pointer transition-all"
                >
                    <Upload size={32} className="mb-2" />
                    <span className="text-sm font-medium">לחץ כאן להוספת קובץ</span>
                    <span className="text-xs mt-1">PDF, DOCX, JPG</span>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        onChange={handleFileUpload}
                    />
                </div>

                <div className="space-y-2">
                    {(!editedLead.files || editedLead.files.length === 0) && (
                        <p className="text-center text-gray-400 text-sm py-4">אין קבצים בתיק זה</p>
                    )}
                    {editedLead.files?.map((file, idx) => (
                        <div key={idx} className="bg-white p-4 rounded-lg border border-gray-200 flex items-center justify-between shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="bg-gray-100 p-2 rounded">
                                    <FileText size={20} className="text-gray-600" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-800">{file.name}</p>
                                    <p className="text-xs text-gray-400">{file.date} • {file.size}</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => removeFile(idx)}
                                className="text-gray-400 hover:text-red-500 p-2"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
          )}

          {/* --- RESPONSE TAB --- */}
          {activeTab === 'response' && (
            <div className="space-y-4">
              {!draftEmail ? (
                 <div className="text-center py-12">
                 <button
                   onClick={handleDraftResponse}
                   disabled={isDrafting}
                   className="bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-full hover:bg-gray-50 transition-all flex items-center gap-2 mx-auto shadow-sm"
                 >
                    {isDrafting ? 'כותב...' : 'צור טיוטה למייל ראשוני (AI)'}
                 </button>
                 <p className="text-xs text-gray-400 mt-4 max-w-xs mx-auto">
                     המערכת תנסח מייל ראשוני בסיסי ללקוח על בסיס השם שלו.
                 </p>
               </div>
              ) : (
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden animate-fade-in">
                  <div className="bg-gray-100 px-4 py-2 border-b border-gray-200 flex justify-between items-center">
                    <span className="text-xs font-semibold text-gray-500 uppercase">טיוטה</span>
                    <button 
                      onClick={() => navigator.clipboard.writeText(draftEmail)}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      העתק טקסט
                    </button>
                  </div>
                  <textarea
                    className="w-full h-64 p-4 text-gray-800 text-sm resize-none focus:outline-none"
                    value={draftEmail}
                    onChange={(e) => setDraftEmail(e.target.value)}
                  />
                  <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-end">
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-blue-700 transition-colors">
                      <Send size={16} />
                      שלח (סימולציה)
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};