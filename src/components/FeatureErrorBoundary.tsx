import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  label: string;
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class FeatureErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Terjadi gangguan pada tampilan ini.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(`[CetakKilat ${this.props.label}]`, error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[60vh] items-center justify-center p-6">
          <div className="ck-card max-w-sm w-full rounded-2xl p-6 text-center space-y-3">
            <AlertTriangle className="mx-auto h-9 w-9 text-[#FACC15]" />
            <h2 className="font-display text-base font-extrabold text-white">
              Halaman {this.props.label} perlu dimuat ulang
            </h2>
            <p className="text-xs text-slate-400">{this.state.message}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="ck-yellow-cta inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Coba Lagi
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
