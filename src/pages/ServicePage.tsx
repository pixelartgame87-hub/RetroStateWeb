import { ArrowRight, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { WhatsAppAction } from '../components/ActionControls';
import { SafeImage } from '../components/SafeImage';
import { formatDateShort } from '../config/site';
import { useAuth } from '../context/AuthContext';
import { TECHNICAL_SERVICES } from '../data/referenceCatalog';
import { createTechnicalInquiry, fetchMyInquiries } from '../lib/firestoreService';
import type { RouteKey, TechnicalInquiry } from '../types/retro';
import { timestampToDate } from '../types/retro';

interface ServicePageProps {
  onNavigate: (route: RouteKey) => void;
  focusForm?: boolean;
}

export function ServicePage({ onNavigate, focusForm = false }: ServicePageProps) {
  const { user, signIn, authReady } = useAuth();
  const [name, setName] = useState(user?.displayName || '');
  const [contact, setContact] = useState('');
  const [consoleModel, setConsoleModel] = useState('');
  const [serviceType, setServiceType] = useState<string>(TECHNICAL_SERVICES[0].title);
  const [description, setDescription] = useState('');
  const [photoInput, setPhotoInput] = useState('');
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [myInquiries, setMyInquiries] = useState<TechnicalInquiry[]>([]);

  useEffect(() => {
    if (user?.displayName && !name) setName(user.displayName);
  }, [user, name]);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setMyInquiries([]);
      return;
    }
    fetchMyInquiries(user.uid)
      .then((list) => setMyInquiries(list))
      .catch(() => setMyInquiries([]));
  }, [authReady, user]);

  useEffect(() => {
    if (focusForm) {
      const el = document.getElementById('formulario-consulta');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [focusForm]);

  const addPhotoUrl = () => {
    const trimmed = photoInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setError('Ingresá una URL de imagen válida (https://...).');
      return;
    }
    if (photoUrls.length >= 4) {
      setError('Podés adjuntar hasta 4 enlaces de fotografía por consulta.');
      return;
    }
    setError(null);
    setPhotoUrls((prev) => [...prev, trimmed]);
    setPhotoInput('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!user) {
      setError('Iniciá sesión con Google para registrar el ticket en nuestra base de datos, o usá el botón de WhatsApp directo.');
      return;
    }
    if (!user.emailVerified) {
      setError('Tu cuenta necesita un correo electrónico verificado para enviar consultas.');
      return;
    }
    if (name.trim().length < 2 || contact.trim().length < 4 || consoleModel.trim().length < 2 || description.trim().length < 10) {
      setError('Completá nombre, medio de contacto, modelo de consola y una descripción de al menos 10 caracteres.');
      return;
    }

    setSubmitting(true);
    try {
      await createTechnicalInquiry(user.uid, {
        name,
        contact,
        consoleModel,
        serviceType,
        description,
        photoUrls,
      });
      setSuccess(true);
      setConsoleModel('');
      setDescription('');
      setPhotoUrls([]);
      const updated = await fetchMyInquiries(user.uid);
      setMyInquiries(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos guardar tu consulta.');
    } finally {
      setSubmitting(false);
    }
  };

  const prefillService = (title: string) => {
    setServiceType(title);
    const el = document.getElementById('formulario-consulta');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const whatsappSummary = `Hola RETRO STATE, consulta técnica:\n- Nombre: ${name || '-'}\n- Equipo: ${consoleModel || '-'}\n- Servicio: ${serviceType}\n- Problema: ${description || '-'}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="max-w-3xl mb-12">
        <p className="text-xs font-mono text-[#39D98A] mb-2">Servicio técnico especializado</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#F1F3F5] mb-4">
          Electrónica, restauración y mantenimiento para consolas clásicas
        </h1>
        <p className="text-base text-[#A0A8B5] leading-relaxed">
          Trabajamos sobre hardware original con criterios de preservación. Cada equipo ingresa a
          diagnóstico en banco antes de cualquier intervención y se valida con pruebas prolongadas.
        </p>
      </div>

      {/* Services Numbered List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
        {TECHNICAL_SERVICES.map((svc) => (
          <article
            key={svc.index}
            className="bg-[#121418] border border-[#262B35] rounded-lg overflow-hidden flex flex-col"
          >
            <SafeImage src={svc.image} alt={svc.title} aspectClass="aspect-[16/10]" />
            <div className="p-5 flex-1 flex flex-col">
              <h2 className="text-base font-bold text-[#F1F3F5] mb-2">
                <span className="font-mono text-[#39D98A] mr-1.5">{svc.index}.</span>
                {svc.title}
              </h2>
              <p className="text-sm text-[#A0A8B5] leading-relaxed mb-3">{svc.summary}</p>
              <p className="text-xs text-[#727B8A] mb-5 mt-auto">{svc.scope}</p>
              <button
                type="button"
                onClick={() => prefillService(svc.title)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#39D98A] hover:underline underline-offset-4 cursor-pointer self-start"
              >
                <span>Solicitar presupuesto</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Technical Inquiry Form */}
      <section
        id="formulario-consulta"
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-12 border-t border-[#262B35]"
      >
        <div className="lg:col-span-5">
          <p className="text-xs font-mono text-[#F97316] mb-2">Consultas técnicas</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#F1F3F5] mb-4">
            Enviá los datos de tu equipo
          </h2>
          <p className="text-sm text-[#A0A8B5] leading-relaxed mb-6">
            Al iniciar sesión podés registrar tu consulta con seguimiento de estado en línea. Si
            preferís conversar directamente, enviá los mismos datos por WhatsApp.
          </p>
          <WhatsAppAction message={whatsappSummary} label="Enviar consulta por WhatsApp" />
          <div className="mt-8 pt-6 border-t border-[#262B35]">
            <h3 className="text-xs font-semibold text-[#F1F3F5] mb-2">¿Querés ver trabajos previos?</h3>
            <button
              type="button"
              onClick={() => onNavigate('repairs')}
              className="text-sm text-[#39D98A] hover:underline underline-offset-4 cursor-pointer"
            >
              Ir a la galería de reparaciones
            </button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="bg-[#121418] border border-[#262B35] rounded-lg p-6 sm:p-8 space-y-5"
          >
            {!user && (
              <div className="bg-[#181B21] border border-[#262B35] rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-[#A0A8B5]">
                  Iniciá sesión con Google para guardar y seguir el estado de tu consulta técnica.
                </p>
                <button
                  type="button"
                  onClick={signIn}
                  className="px-3.5 py-2 text-xs font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Acceder
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A0A8B5] mb-1.5" htmlFor="inq-name">
                  Nombre completo
                </label>
                <input
                  id="inq-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  placeholder="Tu nombre"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5] focus:outline-none focus:border-[#39D98A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A0A8B5] mb-1.5" htmlFor="inq-contact">
                  Medio de contacto (WhatsApp o Email)
                </label>
                <input
                  id="inq-contact"
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  maxLength={120}
                  placeholder="Email o teléfono de contacto"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5] focus:outline-none focus:border-[#39D98A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A0A8B5] mb-1.5" htmlFor="inq-model">
                  Modelo de consola
                </label>
                <input
                  id="inq-model"
                  type="text"
                  required
                  value={consoleModel}
                  onChange={(e) => setConsoleModel(e.target.value)}
                  maxLength={100}
                  placeholder="Ej: SNES Fat, PS1 SCPH-5501, Game Gear"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5] focus:outline-none focus:border-[#39D98A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A0A8B5] mb-1.5" htmlFor="inq-service">
                  Tipo de servicio
                </label>
                <select
                  id="inq-service"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5] focus:outline-none focus:border-[#39D98A]"
                >
                  {TECHNICAL_SERVICES.map((s) => (
                    <option key={s.index} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A0A8B5] mb-1.5" htmlFor="inq-desc">
                Descripción del problema
              </label>
              <textarea
                id="inq-desc"
                required
                rows={4}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Contanos qué síntoma presenta, si sufrió golpes, humedad o intentos previos de reparación."
                className="w-full px-3.5 py-2.5 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5] focus:outline-none focus:border-[#39D98A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A0A8B5] mb-1.5" htmlFor="inq-photo">
                Fotografías del equipo (enlaces https://, hasta 4)
              </label>
              <div className="flex gap-2">
                <input
                  id="inq-photo"
                  type="url"
                  value={photoInput}
                  onChange={(e) => setPhotoInput(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 px-3.5 py-2 text-sm bg-[#0A0B0D] border border-[#262B35] rounded-md text-[#F1F3F5] focus:outline-none focus:border-[#39D98A]"
                />
                <button
                  type="button"
                  onClick={addPhotoUrl}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#181B21] border border-[#262B35] text-[#F1F3F5] rounded-md hover:border-[#39D98A]/60 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Agregar</span>
                </button>
              </div>
              {photoUrls.length > 0 && (
                <ul className="mt-2 space-y-1.5">
                  {photoUrls.map((url, idx) => (
                    <li
                      key={`${url}-${idx}`}
                      className="flex items-center justify-between gap-2 text-xs text-[#A0A8B5] bg-[#0A0B0D] border border-[#262B35] px-3 py-1.5 rounded"
                    >
                      <span className="truncate">{url}</span>
                      <button
                        type="button"
                        onClick={() => setPhotoUrls((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-[#F97316] hover:text-[#F1F3F5] cursor-pointer shrink-0"
                        aria-label="Quitar fotografía"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {error && <p className="text-xs text-[#F97316]">{error}</p>}
            {success && (
              <div className="flex items-center gap-2 text-xs text-[#39D98A]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Consulta registrada correctamente. Podés seguir su estado abajo.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-6 py-3 text-sm font-semibold bg-[#39D98A] text-[#0A0B0D] rounded-md hover:bg-[#2FC57B] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting ? 'Enviando...' : 'Enviar consulta técnica'}
            </button>
          </form>

          {user && myInquiries.length > 0 && (
            <div className="mt-8 bg-[#121418] border border-[#262B35] rounded-lg p-6">
              <h3 className="text-base font-bold text-[#F1F3F5] mb-4">Mis consultas enviadas</h3>
              <div className="divide-y divide-[#262B35]">
                {myInquiries.map((inq) => (
                  <div key={inq.id} className="py-3.5">
                    <div className="flex items-center justify-between gap-4 mb-1">
                      <span className="text-sm font-semibold text-[#F1F3F5]">
                        {inq.consoleModel} · {inq.serviceType}
                      </span>
                      <span className="font-mono text-xs text-[#39D98A]">{inq.status}</span>
                    </div>
                    <p className="text-xs text-[#A0A8B5] mb-1">{inq.description}</p>
                    {inq.adminNotes && (
                      <p className="text-xs text-[#F97316] mt-1">
                        Respuesta del taller: {inq.adminNotes}
                      </p>
                    )}
                    <p className="text-[11px] font-mono text-[#727B8A] mt-1">
                      {formatDateShort(timestampToDate(inq.createdAt))}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
