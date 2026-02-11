import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Lead, LeadStatus } from '../types';
import { Users, Clock, TrendingUp, MapPin } from 'lucide-react';

interface DashboardProps {
  leads: Lead[];
}

const COLORS = ['#0ea5e9', '#22c55e', '#f59e0b', '#ef4444', '#6366f1'];

export const Dashboard: React.FC<DashboardProps> = ({ leads }) => {
  // Calculate Stats
  const totalLeads = leads.length;
  const newLeads = leads.filter(l => l.status === LeadStatus.NEW).length;
  const inProgress = leads.filter(l => l.status === LeadStatus.IN_PROGRESS).length;
  const waitingDocs = leads.filter(l => l.status === LeadStatus.WAITING_FOR_DOCS).length;

  // Prepare Chart Data - By Status
  const statusData = Object.values(LeadStatus).map(status => ({
    name: status,
    value: leads.filter(l => l.status === status).length
  })).filter(d => d.value > 0);

  // Prepare Chart Data - By City (Top 5)
  // FIX: Explicitly type the accumulator in the reduce function to prevent potential type inference issues.
  const cityCounts = leads.reduce((acc: Record<string, number>, lead) => {
    const city = lead.city || 'לא צוין';
    acc[city] = (acc[city] || 0) + 1;
    return acc;
  }, {});

  const cityData = Object.entries(cityCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5); // Top 5 cities

  return (
    <div className="space-y-6 animate-fade-in">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">סה"כ לידים</p>
            <h3 className="text-2xl font-bold text-gray-800">{totalLeads}</h3>
          </div>
          <div className="p-3 bg-blue-50 rounded-full text-blue-600">
            <Users size={24} />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">לידים חדשים</p>
            <h3 className="text-2xl font-bold text-gray-800">{newLeads}</h3>
          </div>
          <div className="p-3 bg-green-50 rounded-full text-green-600">
            <TrendingUp size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">בטיפול פעיל</p>
            <h3 className="text-2xl font-bold text-gray-800">{inProgress}</h3>
          </div>
          <div className="p-3 bg-yellow-50 rounded-full text-yellow-600">
            <Clock size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">ממתינים למסמכים</p>
            <h3 className="text-2xl font-bold text-gray-800">{waitingDocs}</h3>
          </div>
          <div className="p-3 bg-purple-50 rounded-full text-purple-600">
            <FileTextIcon /> 
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">סטטוס תיקים</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* City Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">מובילים גיאוגרפית (ערים)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={80} tick={{fontSize: 12}} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper component for the icon
function FileTextIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
      <line x1="10" y1="9" x2="8" y2="9"/>
    </svg>
  );
}