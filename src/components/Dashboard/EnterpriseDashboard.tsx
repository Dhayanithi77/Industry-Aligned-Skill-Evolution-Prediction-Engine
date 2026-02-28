import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Briefcase, Users, Map as MapIcon, TrendingUp, Search, Filter, Building2 } from "lucide-react";
import { User as UserType } from "../../types";

interface EnterpriseDashboardProps {
  user: UserType;
}

export default function EnterpriseDashboard({ user }: EnterpriseDashboardProps) {
  const hiringData = [
    { month: "Jan", demand: 45 },
    { month: "Feb", demand: 52 },
    { month: "Mar", demand: 68 },
    { month: "Apr", demand: 74 },
    { month: "May", demand: 85 },
    { month: "Jun", demand: 92 },
  ];

  const shortageData = [
    { name: "AI/ML", value: 40 },
    { name: "Cloud", value: 25 },
    { name: "DevOps", value: 20 },
    { name: "Security", value: 15 },
  ];

  const COLORS = ["#4f46e5", "#6366f1", "#818cf8", "#a5b4fc"];

  const regions = [
    { name: "Silicon Valley", lat: 37.7749, lng: -122.4194, demand: 95 },
    { name: "Tiruppur", lat: 11.1154, lng: 77.3546, demand: 90 },
    { name: "Bangalore", lat: 12.9716, lng: 77.5946, demand: 88 },
    { name: "London", lat: 51.5074, lng: -0.1278, demand: 72 },
    { name: "Berlin", lat: 52.5200, lng: 13.4050, demand: 65 },
    { name: "Singapore", lat: 1.3521, lng: 103.8198, demand: 82 },
  ];

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl font-black">
            {user.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{user.name}</h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-sm text-slate-500 flex items-center gap-1">
                <Building2 className="w-3 h-3" />
                Enterprise Partner
              </span>
              {user.district && (
                <span className="text-sm text-slate-500 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {user.district}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-center">
            <div className="text-2xl font-black text-indigo-600">12</div>
            <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Open Roles</div>
          </div>
          <div className="h-10 w-px bg-slate-100"></div>
          <div className="text-center">
            <div className="text-2xl font-black text-emerald-600">92%</div>
            <div className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Talent Match</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Hiring Demand Forecast */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
            <TrendingUp className="text-indigo-600" />
            5-Year Hiring Demand Forecast
          </h2>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hiringData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="demand" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skill Shortage Analytics */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Briefcase className="text-indigo-600" />
            Internal Skill Shortage
          </h2>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={shortageData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {shortageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-3">
            {shortageData.map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[i]}}></div>
                  <span className="text-sm font-medium text-slate-600">{item.name}</span>
                </div>
                <span className="text-sm font-bold text-slate-900">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Cost of Talent Section */}
        <div className="lg:col-span-3 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
            <TrendingUp className="text-emerald-600" />
            Market Cost of Talent (Annual LPA)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
               { role: "AI Engineer",     cost: "5–9 ",  trend: "+12%" },
               { role: "Full Stack Dev",   cost: "3.5–7 ",trend: "+8%"  },
               { role: "Cloud Architect",  cost: "7–10 ", trend: "+15%" },
               { role: "Data Scientist",   cost: "6–12 ",trend: "+10%" }
            ].map((item, i) => (
              <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{item.role}</div>
                <div className="text-xl font-black text-slate-900">₹{item.cost} LPA</div>
                <div className="text-[10px] font-bold text-emerald-600 mt-1">{item.trend} YoY Growth</div>
              </div>
            ))}
          </div>
        </div>

        {/* Talent Gap Map */}
        <div className="lg:col-span-3 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
            <MapIcon className="text-indigo-600" />
            Global Talent Availability Index
          </h2>
          <div className="h-[400px] w-full rounded-xl overflow-hidden border border-slate-100">
            <MapContainer center={[20, 0]} zoom={2} style={{ height: "100%", width: "100%" }}>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              {regions.map((region, i) => (
                <CircleMarker 
                  key={i} 
                  center={[region.lat, region.lng]} 
                  radius={region.demand / 5}
                  pathOptions={{ color: '#4f46e5', fillColor: '#4f46e5', fillOpacity: 0.6 }}
                >
                  <Popup>
                    <div className="p-2">
                      <div className="font-bold text-slate-900">{region.name}</div>
                      <div className="text-xs text-slate-500">Demand Index: {region.demand}</div>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
