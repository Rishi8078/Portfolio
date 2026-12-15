import { useLayoutEffect } from 'react';
import { BackgroundFull } from '../components/Background';
import FloatingBack from '../components/FloatingBack';

export default function BackgroundPage() {
  useLayoutEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }, []);
  return (
    <div className="relative min-h-screen bg-[#040810]">
      <FloatingBack to="/" label="Back to home" />
      <BackgroundFull />
    </div>
  );
}
