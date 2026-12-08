import React, { useEffect, useState } from 'react';
import { 
  X, 
  Check, 
  Sparkles, 
  Cpu, 
  Code, 
  Scale, 
  Palette, 
  Layers, 
  ArrowRight,
  GraduationCap,
  ShieldCheck
} from 'lucide-react';
import { Degree, Specialization, DegreeId } from '../types';
import { SUPPORTED_DEGREES } from '../data/curriculumData';

interface DegreeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  degrees?: Degree[];
  selectedDegree: Degree;
  selectedSpecialization?: Specialization;
  selectedSemester: number;
  onApply: (degree: Degree, specialization: Specialization, semester: number) => void;
}

export const DegreeSelectorModal: React.FC<DegreeSelectorModalProps> = ({
  isOpen,
  onClose,
  degrees,
  selectedDegree,
  selectedSpecialization,
  selectedSemester,
  onApply
}) => {
  const degreesList = degrees && degrees.length > 0 ? degrees : SUPPORTED_DEGREES;
  const [tempDegreeId, setTempDegreeId] = useState<DegreeId>(selectedDegree.id);
  const currentDegree = degreesList.find((d) => d.id === tempDegreeId) || degreesList[0];

  const defaultSpec = currentDegree.specializations[0];
  const [tempSpecId, setTempSpecId] = useState<string>(
    selectedSpecialization && currentDegree.specializations.some((s) => s.id === selectedSpecialization.id)
      ? selectedSpecialization.id
      : defaultSpec?.id || 'general'
  );

  const [tempSemester, setTempSemester] = useState<number>(selectedSemester);

  useEffect(() => {
    if (!isOpen) return;
    setTempDegreeId(selectedDegree.id);
    const matchedSpec =
      selectedSpecialization && selectedDegree.specializations.some((s) => s.id === selectedSpecialization.id)
        ? selectedSpecialization.id
        : selectedDegree.specializations[0]?.id || 'general';
    setTempSpecId(matchedSpec);
    setTempSemester(Math.min(Math.max(1, selectedSemester), selectedDegree.totalSemesters));
  }, [isOpen, selectedDegree, selectedSpecialization, selectedSemester]);

  if (!isOpen) return null;

  const handleDegreeChange = (degreeId: DegreeId) => {
    setTempDegreeId(degreeId);
    const targetDegree = degreesList.find((d) => d.id === degreeId) || degreesList[0];
    setTempSpecId(targetDegree.specializations[0]?.id || 'general');
    if (tempSemester > targetDegree.totalSemesters) {
      setTempSemester(targetDegree.totalSemesters);
    }
  };

  const handleConfirm = () => {
    const deg = degreesList.find((d) => d.id === tempDegreeId) || degreesList[0];
    const spec = deg.specializations.find((s) => s.id === tempSpecId) ||
      deg.specializations[0] || {
        id: 'general',
        name: 'General',
        shortName: 'General',
        description: `${deg.name} Core Curriculum`
      };
    onApply(deg, spec, tempSemester);
    onClose();
  };

  const getDegreeIcon = (id: DegreeId) => {
    switch (id) {
      case 'btech':
        return <Cpu className="w-5 h-5" />;
      case 'bca':
        return <Code className="w-5 h-5" />;
      case 'law':
        return <Scale className="w-5 h-5" />;
      case 'multimedia':
        return <Palette className="w-5 h-5" />;
      default:
        return <GraduationCap className="w-5 h-5" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white border border-slate-200/80 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden text-slate-900 flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 border border-indigo-400/30 flex items-center justify-center text-indigo-400">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight text-white flex items-center gap-2">
                <span>Select Academic Curriculum</span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  NEP 2020 Multi-Degree
                </span>
              </h2>
              <p className="text-xs text-slate-300">
                Choose your degree, specialization branch, and current semester.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* STEP 1: Select Degree */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px] flex items-center justify-center font-bold">1</span>
              <span>Choose Degree Program</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {degreesList.map((deg) => {
                const isSelected = tempDegreeId === deg.id;
                return (
                  <button
                    key={deg.id}
                    onClick={() => handleDegreeChange(deg.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 shadow-xs ring-2 ring-indigo-500/20 text-indigo-950'
                        : 'border-slate-200/80 bg-slate-50/50 hover:bg-slate-100/70 text-slate-700'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-2xs">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                    )}
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-2 ${
                      isSelected ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
                    }`}>
                      {getDegreeIcon(deg.id)}
                    </div>
                    <div>
                      <span className="text-xs font-black block">{deg.shortName}</span>
                      <span className="text-[10px] text-slate-500 font-medium block truncate">
                        {deg.category}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 2: Select Specialization / Branch */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px] flex items-center justify-center font-bold">2</span>
              <span>Choose Specialization / Branch ({currentDegree.shortName})</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentDegree.specializations.map((spec) => {
                const isSelected = tempSpecId === spec.id;
                return (
                  <button
                    key={spec.id}
                    onClick={() => setTempSpecId(spec.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all relative ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/80 shadow-xs ring-2 ring-indigo-500/20 text-indigo-950'
                        : 'border-slate-200/80 bg-slate-50/50 hover:bg-slate-100/70 text-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-black text-slate-900 block">
                        {spec.name}
                      </span>
                      {isSelected && (
                        <div className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                      {spec.description}
                    </p>
                    {spec.badge && (
                      <span className="inline-block mt-2 text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 border border-indigo-200">
                        ★ {spec.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 3: Select Semester (1 to 8) */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px] flex items-center justify-center font-bold">3</span>
              <span>Select Current Semester</span>
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {Array.from({ length: currentDegree.totalSemesters }, (_, i) => i + 1).map((semNum) => {
                const isSelected = tempSemester === semNum;
                const isAdvanced = semNum >= 7;
                return (
                  <button
                    key={semNum}
                    onClick={() => setTempSemester(semNum)}
                    className={`py-3 px-2 rounded-2xl border text-center transition-all flex flex-col items-center justify-center ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-md font-black ring-2 ring-indigo-500/20'
                        : 'border-slate-200/80 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold'
                    }`}
                  >
                    <span className="text-xs uppercase">Sem</span>
                    <span className="text-base font-extrabold">{semNum}</span>
                    {isAdvanced && (
                      <span className={`text-[9px] font-bold block ${isSelected ? 'text-amber-200' : 'text-amber-600'}`}>
                        Honours
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-4">
          <div className="text-xs text-slate-600 hidden sm:block">
            Selected: <strong className="text-slate-900">{currentDegree.shortName}</strong> •{' '}
            <strong className="text-slate-900">{currentDegree.specializations.find((s) => s.id === tempSpecId)?.shortName}</strong> •{' '}
            <strong className="text-indigo-600">Semester {tempSemester}</strong>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-md flex items-center gap-2 transition-all active:scale-95"
            >
              <span>Load Curriculum</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
