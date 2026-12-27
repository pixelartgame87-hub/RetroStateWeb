import { ArrowLeft } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ShareLinkButton, WhatsAppAction } from '../components/ActionControls';
import { SafeImage } from '../components/SafeImage';
import { buildShareUrl } from '../lib/router';
import type { RepairRecord, RouteKey } from '../types/retro';

interface RepairsPageProps {
  repairs: RepairRecord[];
  selectedSlug?: string;
  onNavigate: (route: RouteKey, slug?: string) => void;
}

export function RepairsPage({ repairs, selectedSlug, onNavigate }: RepairsPageProps) {
  const [manufacturer, setManufacturer] = useState('Todos');
  const [consoleFilter, setConsoleFilter] = useState('Todas');
  const [typeFilter, setTypeFilter] = useState('Todos');

  const selectedRepair = selectedSlug
    ? repairs.find((r) => r.slug === selectedSlug || r.id === selectedSlug)
    : undefined;

  const manufacturers = useMemo(
    () => ['Todos', ...Array.from(new Set(repairs.map((r) => r.manufacturer)))],
    [repairs]
  );
  const consoles = useMemo(
    () => ['Todas', ...Array.from(new Set(repairs.map((r) => r.consoleModel)))],
    [repairs]
  );
  const types = useMemo(
    () => ['Todos', ...Array.from(new Set(repairs.map((r) => r.repairType)))],
    [repairs]
  );

  const filtered = useMemo(
    () =>
      repairs.filter(
        (r) =>
          (manufacturer === 'Todos' || r.manufacturer === manufacturer) &&
          (consoleFilter === 'Todas' || r.consoleModel === consoleFilter) &&
          (typeFilter === 'Todos' || r.repairType === typeFilter)
      ),
    [repairs, manufacturer, consoleFilter, typeFilter]
  );

  if (selectedRepair) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button
          type="button"
          onClick={() => onNavigate('repairs')}
          className="inline-flex items-center gap-1.5 text-sm text-[#A0A8B5] hover:text-[#F1F3F5] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver a reparaciones</span>
        </button>

        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-xs text-[#A0A8B5] mb-2">
              <span>{selectedRepair.manufacturer}</span>
              <span aria-hidden="true"> · </span>
              <span>{selectedRepair.consoleModel}</span>
              <span aria-hidden="true"> · </span>
              <span>{selectedRepair.repairType}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono text-[#39D98A]">{selectedRepair.status}</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F1F3F5]">
              {selectedRepair.title}
            </h1>
            <p className="text-xs font-mono text-[#727B8A] mt-2">
              Publicado: {selectedRepair.publishedDate}
              {selectedRepair.isReference ? ' · Registro base de taller' : ''}
            </p>
          </div>
          <ShareLinkButton
            url={buildShareUrl('repairs', selectedRepair.slug)}
            title={selectedRepair.title}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <figure className="bg-[#121418] border border-[#262B35] rounded-lg overflow-hidden">
            <SafeImage
              src={selectedRepair.beforeImageUrl}
              alt={`Estado inicial: ${selectedRepair.title}`}
            />
            <figcaption className="px-4 py-2.5 text-xs text-[#A0A8B5] border-t border-[#262B35]">
              Estado inicial / diagnóstico en banco
            </figcaption>
          </figure>
          <figure className="bg-[#121418] border border-[#262B35] rounded-lg overflow-hidden">
            <SafeImage
              src={selectedRepair.afterImageUrl}
              alt={`Resultado final: ${selectedRepair.title}`}
            />
            <figcaption className="px-4 py-2.5 text-xs text-[#39D98A] border-t border-[#262B35]">
              Resultado final verificado
            </figcaption>
          </figure>
        </div>

        <div className="bg-[#121418] border border-[#262B35] rounded-lg p-6 sm:p-8 space-y-6 mb-8">
          <div>
            <h2 className="text-xs font-mono text-[#F97316] mb-1.5">Problema detectado</h2>
            <p className="text-sm text-[#F1F3F5] leading-relaxed">{selectedRepair.initialProblem}</p>
          </div>
          <div className="pt-5 border-t border-[#262B35]">
            <h2 className="text-xs font-mono text-[#39D98A] mb-1.5">Diagnóstico técnico</h2>
            <p className="text-sm text-[#F1F3F5] leading-relaxed">{selectedRepair.diagnosis}</p>
          </div>
          <div className="pt-5 border-t border-[#262B35]">
            <h2 className="text-xs font-mono text-[#39D98A] mb-1.5">Trabajo realizado</h2>
            <p className="text-sm text-[#F1F3F5] leading-relaxed">{selectedRepair.workPerformed}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('inquiries')}
            className="px-5 py-2.5 text-sm font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md hover:bg-[#2FC57B] cursor-pointer"
          >
            Consultar reparación similar
          </button>
          <WhatsAppAction
            variant="secondary"
            message={`Hola RETRO STATE, vi la reparación "${selectedRepair.title}" (${selectedRepair.consoleModel}) y quiero consultar por un equipo similar.`}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="max-w-3xl mb-10">
        <p className="text-xs font-mono text-[#39D98A] mb-2">Galería de reparaciones</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F1F3F5] mb-3">
          Trabajos reales documentados paso a paso
        </h1>
        <p className="text-base text-[#A0A8B5] leading-relaxed">
          Estado inicial, diagnóstico electrónico, procedimiento de restauración y resultado final
          de cada consola que pasa por el banco técnico.
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10 pb-6 border-b border-[#262B35]">
        <div>
          <label className="block text-xs text-[#A0A8B5] mb-1.5" htmlFor="rep-man">
            Fabricante
          </label>
          <select
            id="rep-man"
            value={manufacturer}
            onChange={(e) => setManufacturer(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#121418] border border-[#262B35] rounded-md text-[#F1F3F5] focus:outline-none focus:border-[#39D98A]"
          >
            {manufacturers.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#A0A8B5] mb-1.5" htmlFor="rep-con">
            Consola
          </label>
          <select
            id="rep-con"
            value={consoleFilter}
            onChange={(e) => setConsoleFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#121418] border border-[#262B35] rounded-md text-[#F1F3F5] focus:outline-none focus:border-[#39D98A]"
          >
            {consoles.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#A0A8B5] mb-1.5" htmlFor="rep-type">
            Tipo de reparación
          </label>
          <select
            id="rep-type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#121418] border border-[#262B35] rounded-md text-[#F1F3F5] focus:outline-none focus:border-[#39D98A]"
          >
            {types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#121418] border border-[#262B35] rounded-lg p-12 text-center">
          <p className="text-sm text-[#A0A8B5] mb-4">
            No encontramos reparaciones que coincidan con esos filtros.
          </p>
          <button
            type="button"
            onClick={() => {
              setManufacturer('Todos');
              setConsoleFilter('Todas');
              setTypeFilter('Todos');
            }}
            className="px-4 py-2 text-xs font-medium bg-[#181B21] border border-[#262B35] rounded-md text-[#F1F3F5] cursor-pointer"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((repair) => (
            <article
              key={repair.id}
              onClick={() => onNavigate('repairs', repair.slug)}
              className="group cursor-pointer bg-[#121418] border border-[#262B35] rounded-lg overflow-hidden hover:border-[#39D98A]/60 transition-colors flex flex-col"
            >
              <SafeImage
                src={repair.afterImageUrl || repair.beforeImageUrl}
                alt={repair.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="p-5 flex-1 flex flex-col">
                <p className="text-xs text-[#A0A8B5] mb-2">
                  <span>{repair.manufacturer}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{repair.consoleModel}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono text-[#39D98A]">{repair.status}</span>
                </p>
                <h2 className="text-base font-bold text-[#F1F3F5] mb-2 group-hover:text-[#39D98A] transition-colors">
                  {repair.title}
                </h2>
                <p className="text-xs text-[#A0A8B5] line-clamp-2 leading-relaxed mb-4">
                  {repair.initialProblem}
                </p>
                <div className="mt-auto pt-3 border-t border-[#262B35] flex items-center justify-between text-[11px] font-mono text-[#727B8A]">
                  <span>{repair.repairType}</span>
                  <span>{repair.publishedDate}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
