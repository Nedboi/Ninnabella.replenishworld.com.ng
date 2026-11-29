import { RECAPTCHASITEKEY } from "configs/app-global";
import ReCAPTCHA from "react-google-recaptcha";
import { useEffect } from "react";

const Recaptcha = ({ onChange }) => {
  useEffect(() => {
    if (!RECAPTCHASITEKEY) {
      onChange('demo-recaptcha-token');
    }
  }, []);

  if (!RECAPTCHASITEKEY) {
    return null;
  }

  const handleRecaptchaChange = (value) => {
    onChange(value);
  };

  return (
    <ReCAPTCHA
      sitekey={RECAPTCHASITEKEY}
      onChange={handleRecaptchaChange}
    />
  );
};

export default Recaptcha;