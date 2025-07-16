import React, { Component, ReactNode } from 'react';
import { CrashView } from './crash-view';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch() {
    // Error msg already being triggered from exception lib
    this.setState({ hasError: true });
  }

  render() {
    if (this.state.hasError) return <CrashView />;
    return this.props.children;
  }
}

export default ErrorBoundary;
