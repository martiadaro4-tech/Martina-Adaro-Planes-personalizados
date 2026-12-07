import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Ocurrió un error inesperado.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F5F8F8] p-6 text-[#0D2626]">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#DCEAEA] p-6 space-y-4">
            <h1 className="font-display text-lg font-bold text-[#0B3B3B]">
              Algo salió mal en la aplicación
            </h1>
            <p className="text-xs text-[#496666] leading-relaxed">
              Podés recargar la página para continuar trabajando con normalidad.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-9 px-4 rounded-xl bg-[#0F4C4C] hover:bg-[#146363] text-white text-xs font-semibold transition-colors"
            >
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
