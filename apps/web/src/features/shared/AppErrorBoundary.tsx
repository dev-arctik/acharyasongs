// apps/web/src/features/shared/AppErrorBoundary.tsx
// The last line of defence: an uncaught render error shows a calm message with a reload, rather than a white page on every route.
// Wraps the routes only, so the player bar and its audio keep going when one page fails.

import { Component, type ErrorInfo, type ReactNode } from "react";

import Banner from "../../components/communication/Banner";
import Button from "../../components/actions/Button";

interface Props {
  children: ReactNode;
  /** Changing this clears the error, so navigating away from a broken page recovers without a reload. */
  resetKey: string;
}

interface State {
  failed: boolean;
}

// React has no hook for catching render errors, so this is the one class component in the app.
class AppErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidUpdate(prev: Props) {
    const { resetKey } = this.props;
    if (prev.resetKey !== resetKey && this.state.failed) this.setState({ failed: false });
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Kept for whoever opens the console on a reader's report; nothing else sees it.
    console.error(error, info.componentStack);
  }

  render() {
    const { children } = this.props;
    if (!this.state.failed) return children;
    return (
      <div className="px-4 py-8">
        <Banner
          tone="danger"
          action={
            <Button size="sm" onClick={() => window.location.reload()}>
              Reload
            </Button>
          }
        >
          Something went wrong showing this page.
        </Banner>
      </div>
    );
  }
}

export default AppErrorBoundary;
