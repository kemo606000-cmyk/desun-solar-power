import { Component, type ReactNode } from "react";

export class RouteBoundary extends Component<{ children: ReactNode; message: string; retry: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { console.error("DESUN failed to render a component"); }

  render() {
    return this.state.failed ? <section className="screen hpad pt-4" role="alert">
      <h2>{this.props.message}</h2>
      <button type="button" className="btn btn-outline mt-3" onClick={() => this.setState({ failed: false })}>
        {this.props.retry}
      </button>
    </section> : this.props.children;
  }
}
