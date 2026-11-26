import { Link } from 'react-router-dom';

export function LogoMark({ size = 32 }) {
  return (
    <div
      className="flex items-center justify-center rounded-lg bg-brand text-white shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size * 0.56}
        height={size * 0.56}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 2a6 6 0 0 0-6 6c0 4-2 6-2 6h16s-2-2-2-6a6 6 0 0 0-6-6Z" />
        <path d="M9.5 21a2.5 2.5 0 0 0 5 0" />
      </svg>
    </div>
  );
}

export default function Logo({ to = '/', size = 32 }) {
  return (
    <Link to={to} className="flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className="text-[19px] font-extrabold tracking-tight text-gray-900">
        Silent<span className="text-brand">SOS</span>
      </span>
    </Link>
  );
}
