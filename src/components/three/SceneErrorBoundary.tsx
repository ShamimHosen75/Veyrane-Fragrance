import { Component, type ReactNode } from 'react';
import { useLoading } from '@/stores/loadingStore';

interface Props {
  fallback: ReactNode;
  children: ReactNode;
}

/** Catches WebGL / chunk-load failures so the page keeps working with image fallbacks. */
export class SceneErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('[Veyrane] 3D scene unavailable, using image fallback.', error);
    useLoading.getState().failScene();
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
