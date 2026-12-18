// The Komšolook mark: a map pin with an eye – we see what is happening in our neighbourhood.
export default function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg className="logo__mark" viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <rect className="logo__bg" width="64" height="64" rx="16" />
      <path
        className="logo__pin"
        d="M32 9c-9.5 0-16.5 7.2-16.5 16.4C15.5 37 32 55 32 55s16.5-18 16.5-29.6C48.5 16.2 41.5 9 32 9z"
      />
      <path
        className="logo__eye"
        d="M22.5 25.5c2.8-4.2 6.2-6.2 9.5-6.2s6.7 2 9.5 6.2c-2.8 4.2-6.2 6.2-9.5 6.2s-6.7-2-9.5-6.2z"
      />
      <circle className="logo__pupil" cx="32" cy="25.5" r="3.3" />
    </svg>
  );
}
