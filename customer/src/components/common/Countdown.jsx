/**
 * Countdown Timer component for hero slider festive offers
 */
import { useEffect, useState } from 'react';

const Countdown = ({ endTime, label = 'Offer ends', showLabel = true }) => {
  const [remaining, setRemaining] = useState(() => {
    const diff = endTime - new Date();
    return Math.max(0, diff);
  });

  const [isRunning, setIsRunning] = useState(true);

  useEffect(() => {
    if (!isRunning) return;

    const update = setInterval(() => {
      setRemaining((prev) => {
        const newVal = prev - 1000;
        if (newVal <= 0) {
          setIsRunning(false);
          clearInterval(update);
          return 0;
        }
        return newVal;
      });
    }, 1000);

    return () => clearInterval(update);
  }, [isRunning]);

  if (!showLabel) return null;

  const hours = Math.floor(remaining / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  if (remaining <= 0) {
    return <span className="text-sm font-medium text-primary-600">{label} now!</span>;
  }

  return (
    <span className="text-sm font-medium text-primary-600 flex items-center gap-1">
      {label} {hours}h {minutes}m {seconds}s remaining
    </span>
  );
};

export default Countdown;