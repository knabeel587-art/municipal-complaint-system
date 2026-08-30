import React from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="max-w-6xl mx-auto py-12 sm:py-16 px-4 sm:px-6 lg:px-8 space-y-16">
      {/* Hero Section */}
      <div className="text-center space-y-6 max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold shadow-xs">
          <span>🌿</span>
          <span>Balochistan Civic Governance Initiative</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
          Empowering Citizens. <br />
          <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 bg-clip-text text-transparent">
            Resolving Civic Issues Fast.
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Report road damage, sanitation hazards, water supply shortages, and electrical outages across Balochistan.
          Track municipal inspections, dynamic priority scores, and verified resolutions in real time.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-3.5 pt-2">
          <Link
            to="/complaints/new"
            className="w-full sm:w-auto px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow transition-all flex items-center justify-center space-x-2"
          >
            <span>+ Report a Complaint</span>
            <span>&rarr;</span>
          </Link>
          <Link
            to="/complaints"
            className="w-full sm:w-auto px-6 py-3.5 bg-white text-slate-700 hover:text-slate-900 text-sm font-semibold rounded-xl border border-slate-200 shadow-xs hover:bg-slate-50 transition-all flex items-center justify-center space-x-2"
          >
            <span>🔍 Browse Community Issues</span>
          </Link>
        </div>
      </div>

      {/* Quick Statistics Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          <div className="pt-4 sm:pt-0">
            <div className="text-3xl font-extrabold text-indigo-600">32+</div>
            <div className="text-xs text-slate-500 font-medium mt-1">Balochistan Cities & Towns</div>
          </div>
          <div className="pt-4 sm:pt-0">
            <div className="text-3xl font-extrabold text-purple-600">Dynamic</div>
            <div className="text-xs text-slate-500 font-medium mt-1">Priority Triaging Engine</div>
          </div>
          <div className="pt-4 sm:pt-0">
            <div className="text-3xl font-extrabold text-blue-600">Photo & Video</div>
            <div className="text-xs text-slate-500 font-medium mt-1">Verified Evidence Upload</div>
          </div>
          <div className="pt-4 sm:pt-0">
            <div className="text-3xl font-extrabold text-emerald-600">100%</div>
            <div className="text-xs text-slate-500 font-medium mt-1">Citizen Feedback Auditing</div>
          </div>
        </div>
      </div>

      {/* Feature Cards Grid */}
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-slate-900">Modern Civic Infrastructure Workflow</h2>
          <p className="text-sm text-slate-500 max-w-xl mx-auto">
            Engineered for high transparency, rapid municipal response, and community accountability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all space-y-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-2xl shadow-xs">
              📸
            </div>
            <h3 className="font-bold text-slate-900 text-base">Media-Rich Grievance Filing</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              Upload photos or short video clips, select your exact Balochistan city and road location, and get duplicate detection warnings in real time.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-purple-200 transition-all space-y-3">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-2xl shadow-xs">
              ⚡
            </div>
            <h3 className="font-bold text-slate-900 text-base">Community Upvoting & Priority</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              Citizens upvote active issues to dynamically boost priority scores. Urgent, high-impact cases rise to the top of the municipal officer queue.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-200 transition-all space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl shadow-xs">
              ⭐
            </div>
            <h3 className="font-bold text-slate-900 text-base">Verified Feedback & AI Insights</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              Once an officer resolves an issue, citizens submit 1–5 star reviews. Officers utilize AI-powered operational briefings for instant situational awareness.
            </p>
          </div>
        </div>
      </div>

      {/* How it works 3-step banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-8 sm:p-10 shadow-lg">
        <div className="text-center max-w-xl mx-auto mb-8 space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">Step-by-Step</span>
          <h2 className="text-2xl font-bold">How CitizenPortal Works</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="space-y-2 p-4 bg-white/5 rounded-xl border border-white/10">
            <div className="w-8 h-8 rounded-full bg-indigo-500 text-white font-bold text-sm flex items-center justify-center mx-auto">
              1
            </div>
            <h4 className="font-semibold text-sm">Report the Issue</h4>
            <p className="text-xs text-slate-300">Submit grievance details, location, and photo/video evidence.</p>
          </div>

          <div className="space-y-2 p-4 bg-white/5 rounded-xl border border-white/10">
            <div className="w-8 h-8 rounded-full bg-purple-500 text-white font-bold text-sm flex items-center justify-center mx-auto">
              2
            </div>
            <h4 className="font-semibold text-sm">Officer Inspection</h4>
            <p className="text-xs text-slate-300">Municipal team is dispatched, reviews the issue, and updates status.</p>
          </div>

          <div className="space-y-2 p-4 bg-white/5 rounded-xl border border-white/10">
            <div className="w-8 h-8 rounded-full bg-emerald-500 text-white font-bold text-sm flex items-center justify-center mx-auto">
              3
            </div>
            <h4 className="font-semibold text-sm">Resolution & Rating</h4>
            <p className="text-xs text-slate-300">Grievance is resolved and the citizen provides final quality feedback.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
