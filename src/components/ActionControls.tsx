import { Check, MessageCircle, Share2 } from 'lucide-react';
import { useState } from 'react';
import { buildWhatsAppUrl } from '../config/site';
import { useAuth } from '../context/AuthContext';

export function WhatsAppAction({
  message,
  label = 'Consultar por WhatsApp',
  variant = 'primary',
  className = '',
}: {
  message: string;
  label?: string;
  variant?: 'primary' | 'secondary' | 'quiet';
  className?: string;
}) {
  const { siteConfig } = useAuth();
  const [notice, setNotice] = useState<string | null>(null);
  const url = buildWhatsAppUrl(siteConfig.whatsappNumber, message);

  const handleClick = () => {
    if (!url) {
      setNotice(
        'WhatsApp aún no está configurado. Definí VITE_WHATSAPP_NUMBER o cargá el número real en el Panel de Administración.'
      );
      window.setTimeout(() => setNotice(null), 5000);
      return;
    }
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  };

  const styles =
    variant === 'primary'
      ? 'bg-[#39D98A] text-[#0A0B0D] hover:bg-[#2FC57B] font-semibold'
      : variant === 'secondary'
        ? 'bg-[#181B21] text-[#F1F3F5] border border-[#262B35] hover:border-[#39D98A]/60 hover:text-[#39D98A]'
        : 'text-[#39D98A] hover:underline underline-offset-4';

  return (
    <div className="inline-flex flex-col items-start gap-1.5">
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D98A] ${styles} ${className}`}
      >
        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </button>
      {notice && (
        <p className="text-xs text-[#F97316] max-w-xs leading-snug">{notice}</p>
      )}
    </div>
  );
}

export function ShareLinkButton({
  url,
  title,
  label = 'Compartir',
}: {
  url: string;
  title: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } catch {
        // Ignore clipboard errors in restricted iframes
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#A0A8B5] bg-[#181B21] border border-[#262B35] rounded-md hover:text-[#F1F3F5] hover:border-[#3A4252] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-[#39D98A]" aria-hidden="true" />
          <span className="text-[#39D98A]">Enlace copiado</span>
        </>
      ) : (
        <>
          <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
