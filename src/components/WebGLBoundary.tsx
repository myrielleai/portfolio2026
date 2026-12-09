import { Component, type ReactNode } from "react";

// Catches a 3D scene that fails to start (no WebGL on this browser or machine) and shows the
// fallback instead, so one broken canvas can't blank the whole page.
export default class WebGLBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
