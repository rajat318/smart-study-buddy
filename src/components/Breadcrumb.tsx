import React from 'react';
import { ChevronRight, GraduationCap, Cpu, Code, Scale, Palette, Layers } from 'lucide-react';
import { Degree, Specialization } from '../types';

interface BreadcrumbProps {
  degree: Degree;
  specialization?: Specialization;
  semester: number;
  onOpenDegreeSelector: () => void;
  onSelectSemester?: (sem: number) => void;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  degree,
  specialization,
  semester,
  onOpenDegreeSelector,
  onSelectSemester
}) => {
  const getDegreeIcon = () => {
    switch (degree.id) {
      case 'btech':
        return <Cpu className="w-3.5 h-3.5 text-blue-600" />;
      case 'bca':
        return <Code className="w-3.5 h-3.5 text-indigo-600" />;
      case 'law':
        return <Scale className="w-3.5 h-3.5 text-amber-600" />;
      case 'multimedia':
        return <Palette className="w-3.5 h-3.5 text-rose-600" />;
      default:
        return <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />;
    }
  };

  return (
    <nav className="flex items-center flex-wrap gap-1.5 text-xs font-semibold text-slate-600 py-1.5 px-3 rounded-2xl bg-slate-100/80 border border-slate-200/80 shadow-2xs backdrop-blur-xs">
      {/* Degree Segment */}
      <button
        onClick={onOpenDegreeSelector}
        className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg hover:bg-white hover:text-slate-900 text-slate-700 transition-all font-bold"
        title="Click to switch degree program"
      >
        {getDegreeIcon()}
        <span>{degree.shortName}</span>
      </button>

      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />

      {/* Specialization / Branch Segment */}
      {specialization ? (
        <>
          <button
            onClick={onOpenDegreeSelector}
            className="px-2 py-0.5 rounded-lg hover:bg-white hover:text-slate-900 text-slate-700 transition-all truncate max-w-[200px]"
            title={`Branch: ${specialization.name}`}
          >
            {specialization.shortName}
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        </>
      ) : null}

      {/* Semester Segment */}
      <div className="flex items-center gap-1">
        <span className="px-2 py-0.5 rounded-lg bg-indigo-600 text-white font-extrabold shadow-2xs">
          Semester {semester}
        </span>
        {semester >= 7 && (
          <span className="hidden sm:inline text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-md border border-amber-200">
            Honours / Capstone
          </span>
        )}
      </div>

      <button
        onClick={onOpenDegreeSelector}
        className="ml-auto text-[11px] text-indigo-600 hover:text-indigo-800 hover:underline font-bold flex items-center gap-1"
      >
        <span>Change</span>
        <span className="text-[10px]">⇄</span>
      </button>
    </nav>
  );
};
