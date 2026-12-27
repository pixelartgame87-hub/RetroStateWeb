import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    let readable = 'Ocurrió un error inesperado al renderizar esta sección.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        readable = `Error de acceso o sincronización: ${parsed.error}`;
      }
    } catch {
      if (error.message) readable = error.message;
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A0B0D] text-[#F1F3F5] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#121418] border border-[#262B35] rounded-lg p-8">
            <p className="text-xs font-mono text-[#F97316] mb-2">Error de aplicación</p>
            <h1 className="text-2xl font-bold mb-3">No pudimos cargar esta vista</h1>
            <p className="text-sm text-[#A0A8B5] mb-6 leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.hash = '#/';
                window.location.reload();
              }}
              className="px-4 py-2 text-sm font-medium bg-[#39D98A] text-[#0A0B0D] rounded-md hover:bg-[#2FC57B] transition-colors"
            >
              Volver al inicio
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
