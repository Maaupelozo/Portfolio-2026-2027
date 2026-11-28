import { Component } from 'react';
import type { ReactNode } from 'react';

interface SceneBoundaryProps {
  children: ReactNode;
  onFailure: () => void;
}

export class SceneBoundary extends Component<SceneBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
