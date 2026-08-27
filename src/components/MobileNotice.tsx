import { useState } from 'react';

const BANNER_KEY = 'seclab.mobile-banner.dismissed.v1';

function bannerDismissed(): boolean {
  try {
    return localStorage.getItem(BANNER_KEY) === '1';
  } catch {
    return false;
  }
}

// One-time heads-up on phones. Unlike the Net+ lab there is no canvas here, so
// nearly everything works on a small screen. The placement PBQs are the one
// exception, since they need room to drag devices onto a diagram.
export function MobileBanner() {
  const [open, setOpen] = useState(() => !bannerDismissed());
  if (!open) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(BANNER_KEY, '1');
    } catch {
      /* ignore */
    }
    setOpen(false);
  };

  return (
    <div className="mobile-banner" role="status">
      <div className="mobile-banner-text">
        <strong>Studying on your phone.</strong> The drills, quiz, flashcards, match and exam sim
        all work here. The diagram placement PBQs need a bigger screen, so save those for a laptop.
      </div>
      <button className="mobile-banner-close" onClick={dismiss} aria-label="Dismiss">
        ✕
      </button>
    </div>
  );
}
