interface BrandLogoProps {
  /** Text colour class for the wordmark */
  textClassName?: string;
  /** Overall height of the logo block */
  size?: number;
}

/**
 * Ninnabella brand mark — pink lotus symbol + "Ninnabella" wordmark.
 * Framework-agnostic inline SVG so it works anywhere without assets.
 */
export const BrandLogo = ({ textClassName = "text-white", size = 28 }: BrandLogoProps) => (
  <span className="inline-flex items-center gap-2 select-none">
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* lotus petals */}
      <path
        d="M16 4c2.5 3.2 3.8 6.6 3.8 10 0 2.6-.9 5-2.4 6.9a.6.6 0 0 1-.9 0A11.9 11.9 0 0 1 14 14c0-3.4 1.4-6.8 2-10Z"
        fill="#EC32A6"
      />
      <path
        d="M7.5 8.5c3.9.4 7.1 2.1 9.4 5 1.8 2.3 2.6 5 2.3 7.8a.6.6 0 0 1-.8.5c-2.9-.4-5.4-2-7.3-4.6-1.8-2.5-2.8-5.4-3.6-8.7Z"
        fill="#EC32A6"
        fillOpacity=".75"
      />
      <path
        d="M24.5 8.5c-.8 3.3-1.8 6.2-3.6 8.7-1.9 2.6-4.4 4.2-7.3 4.6a.6.6 0 0 1-.8-.5c-.3-2.8.5-5.5 2.3-7.8 2.3-2.9 5.5-4.6 9.4-5Z"
        fill="#EC32A6"
        fillOpacity=".75"
      />
      <path
        d="M4 15.5c3.6-.6 6.9.2 9.8 2.2 2.3 1.6 3.8 3.8 4.4 6.4a.6.6 0 0 1-.6.7c-2.7.5-5.5-.2-7.9-2-2.3-1.8-3.9-4.2-5.7-7.3Z"
        fill="#390078"
      />
      <path
        d="M28 15.5c-1.8 3.1-3.4 5.5-5.7 7.3-2.4 1.8-5.2 2.5-7.9 2a.6.6 0 0 1-.6-.7c.6-2.6 2.1-4.8 4.4-6.4 2.9-2 6.2-2.8 9.8-2.2Z"
        fill="#390078"
      />
    </svg>
    <span className={`text-xl font-extrabold tracking-tight leading-none ${textClassName}`}>
      Ninnabella
    </span>
  </span>
);

export default BrandLogo;
