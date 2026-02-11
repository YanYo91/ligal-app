import React, { useState } from 'react';
import { Lead, LeadStatus, PracticeArea } from '../types';
import { Search, Filter, MoreVertical, MapPin, Phone, ArrowUpDown, ArrowUp, ArrowDown, MessageCircle, Calendar } from 'lucide-react';

interface LeadTableProps {
  leads: Lead[];
  onLeadClick: (lead: Lead) => void;
  isArchiveView?: boolean;
}

type SortKey = keyof Lead;

export const LeadTable: React.FC<LeadTableProps> = ({ leads, onLeadClick, isArchiveView = false }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterArea, setFilterArea] = useState<string>('all');
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: 'asc' | 'desc' } | null>(null);

  const filteredLeads = leads.filter(lead => {
    // Basic filter
    const matchesSearch = 
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      lead.phone.includes(searchTerm) || 
      (lead.city && lead.city.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = filterStatus === 'all' || lead.status === filterStatus;
    const matchesArea = filterArea === 'all' || lead.practiceArea === filterArea;
    
    return matchesSearch && matchesStatus && matchesArea;
  });

  const sortedLeads = [...filteredLeads].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;
    
    const aValue = a[key] ?? ''; 
    const bValue = b[key] ?? '';

    if (aValue < bValue) return direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  const requestSort = (key: SortKey) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: SortKey) => {
    if (!sortConfig || sortConfig.key !== key) {
      return <ArrowUpDown size={14} className="text-gray-400 opacity-50" />;
    }
    return sortConfig.direction === 'asc' ? 
      <ArrowUp size={14} className="text-blue-600" /> : 
      <ArrowDown size={14} className="text-blue-600" />;
  };

  const getStatusColor = (status: LeadStatus) => {
    switch (status) {
      case LeadStatus.NEW: return 'bg-blue-100 text-blue-800 border-blue-200';
      case LeadStatus.IN_PROGRESS: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case LeadStatus.WAITING_FOR_DOCS: return 'bg-purple-100 text-purple-800 border-purple-200';
      case LeadStatus.LEGAL_REVIEW: return 'bg-orange-100 text-orange-800 border-orange-200';
      case LeadStatus.MEETING_SET: return 'bg-teal-100 text-teal-800 border-teal-200';
      case LeadStatus.NO_ANSWER: return 'bg-red-50 text-red-600 border-red-100';
      case LeadStatus.CONVERTED: return 'bg-green-100 text-green-800 border-green-200';
      case LeadStatus.LOST: return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleWhatsApp = (e: React.MouseEvent, phone: string, name: string) => {
    e.stopPropagation();
    let cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.startsWith('0')) cleanPhone = '972' + cleanPhone.substring(1);
    
    const text = encodeURIComponent(`שלום ${name}, מדבר מעורך הדין...`);
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
  };

  const handleCall = (e: React.MouseEvent, phone: string) => {
    e.stopPropagation();
    window.location.href = `tel:${phone}`;
  };

  const formatMeetingDate = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return `${d.getDate()}/${d.getMonth()+1} ${d.getHours()}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full">
      {/* Toolbar */}
      <div className="p-4 border-b border-gray-200 flex flex-col md:flex-row gap-4 justify-between items-center bg-gray-50">
        <div className="relative w-full md:w-96">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="חיפוש לפי שם, טלפון או עיר..."
            className="w-full pr-10 pl-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <Filter size={18} className="text-gray-500 ml-2" />
          
          <select
            className="p-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-blue-500 bg-white"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">כל הסטטוסים</option>
            {Object.values(LeadStatus).map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          <select
            className="p-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-blue-500 bg-white"
            value={filterArea}
            onChange={(e) => setFilterArea(e.target.value)}
          >
            <option value="all">כל התחומים</option>
            {Object.values(PracticeArea).map(area => (
              <option key={area} value={area}>{area}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table Header */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-sm text-right">
          <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
            <tr>
              <th className="px-6 py-4">שם הלקוח</th>
              <th className="px-6 py-4">פרטי קשר ופעולות</th>
              <th className="px-6 py-4">עיר</th>
              <th className="px-6 py-4">תגיות</th>
              <th 
                className="px-6 py-4 cursor-pointer hover:bg-gray-100 transition-colors select-none"
                onClick={() => requestSort('date')}
              >
                <div className="flex items-center gap-2">
                  תאריך פנייה
                  {getSortIcon('date')}
                </div>
              </th>
              <th className="px-6 py-4">סטטוס</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sortedLeads.map((lead) => (
              <tr 
                key={lead.id} 
                onClick={() => onLeadClick(lead)}
                className="hover:bg-blue-50/50 transition-colors cursor-pointer group"
              >
                <td className="px-6 py-4 font-medium text-gray-900">
                  <div className="flex flex-col">
                    <span>{lead.name}</span>
                    {lead.meetingDate && (
                      <span className="flex items-center gap-1 text-[10px] text-teal-600 font-bold mt-1 bg-teal-50 px-1.5 py-0.5 rounded w-fit">
                        <Calendar size={10} />
                        {formatMeetingDate(lead.meetingDate)}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-500">
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col gap-1">
                      <span className="text-gray-800 font-medium">{lead.phone}</span>
                      {lead.secondaryPhone && (
                         <span className="text-gray-400 text-xs">{lead.secondaryPhone}</span>
                      )}
                    </div>
                    {/* Quick Actions */}
                    <div className="flex gap-1 mr-2">
                      <button 
                        onClick={(e) => handleWhatsApp(e, lead.phone, lead.name)}
                        className="p-1.5 bg-green-100 text-green-600 rounded-full hover:bg-green-200 transition-colors"
                        title="שלח הודעת WhatsApp"
                      >
                        <MessageCircle size={14} />
                      </button>
                      <button 
                         onClick={(e) => handleCall(e, lead.phone)}
                        className="p-1.5 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition-colors"
                        title="חייג ללקוח"
                      >
                        <Phone size={14} />
                      </button>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    <MapPin size={10} />
                    {lead.city}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-1">
                    {lead.tags?.length > 0 ? (
                      lead.tags.map((tag, idx) => (
                        <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                          {tag}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-gray-300">-</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-500">{lead.date}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(lead.status)}`}>
                    {lead.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-400 text-left">
                   <button className="p-1 hover:bg-gray-200 rounded text-gray-500">
                      <MoreVertical size={16} />
                   </button>
                </td>
              </tr>
            ))}
            {sortedLeads.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                  {isArchiveView ? 'הארכיון ריק' : 'לא נמצאו לידים תואמים'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};