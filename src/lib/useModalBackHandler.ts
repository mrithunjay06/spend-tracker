import { useEffect, useId, useRef } from 'react';

export function useModalBackHandler(open: boolean, onClose: () => void) {
  const modalId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    let closedByPop = false;
    const prevState =
      window.history.state && typeof window.history.state === 'object'
        ? window.history.state
        : {};

    window.history.pushState(
      { ...prevState, __spendpulseModal: modalId },
      ''
    );

    const handlePopState = (e: PopStateEvent) => {
      const nextModal =
        e.state && typeof e.state === 'object'
          ? e.state.__spendpulseModal
          : undefined;
      if (nextModal !== modalId) {
        closedByPop = true;
        onCloseRef.current();
      }
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (
        !closedByPop &&
        window.history.state &&
        typeof window.history.state === 'object' &&
        window.history.state.__spendpulseModal === modalId
      ) {
        window.history.back();
      }
    };
  }, [open, modalId]);
}
