import type { ReactNode } from 'react';

interface Props {
  icon: string;
  title: string;
  children?: ReactNode;
}

export default function EmptyState({ icon, title, children }: Props) {
  return (
    <div className="empty">
      <span className="empty__icon" aria-hidden="true">
        {icon}
      </span>
      <h3>{title}</h3>
      {children}
    </div>
  );
}
