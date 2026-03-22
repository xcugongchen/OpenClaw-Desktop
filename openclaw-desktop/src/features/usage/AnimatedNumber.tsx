import { useEffect, useState } from 'react';
import CountUp from 'react-countup';

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}

export function AnimatedNumber({
  value,
  duration = 2,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = '',
}: AnimatedNumberProps) {
  const [key, setKey] = useState(0);

  // Reset animation when value changes
  useEffect(() => {
    setKey((prev) => prev + 1);
  }, [value]);

  return (
    <CountUp
      key={key}
      start={0}
      end={value}
      duration={duration}
      prefix={prefix}
      suffix={suffix}
      decimals={decimals}
      separator=","
      className={className}
      useEasing={true}
      easingFn={(t, b, c, d) => {
        // Ease out cubic
        const td = t / d;
        return c * (1 - Math.pow(1 - td, 3)) + b;
      }}
    />
  );
}

// Simplified version for smaller numbers
export function AnimatedCounter({
  value,
  className = '',
}: {
  value: number;
  className?: string;
}) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const duration = 2000; // 2 seconds
    const steps = 60;
    const stepTime = duration / steps;
    const increment = value / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [value]);

  return <span className={className}>{displayValue.toLocaleString()}</span>;
}
