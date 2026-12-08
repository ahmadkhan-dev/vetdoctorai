import React, { useEffect, useState } from "react";

function CountdownOffer() {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + 20); // 20 days from now

  const calculateTimeLeft = () => {
    const now = new Date();
    const difference = targetDate - now;

    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((difference / (1000 * 60)) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    return { days, hours, minutes, seconds };
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="countdown-container">
      <h2 className="countdown-title">
        🎉 Limited-Time Offer: 20 Days Free Access
      </h2>
      <p className="countdown-description">
        Enjoy <strong>20 days of free access</strong> to our skin analysis tool!
        Simply upload an image of your skin condition, and we'll help you detect
        potential issues with smart AI-powered insights.
      </p>
      <p className="countdown-timer">
        Offer ends in{" "}
        <strong>
          {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m{" "}
          {timeLeft.seconds}s
        </strong>
      </p>
    </div>
  );
}

export default CountdownOffer;
