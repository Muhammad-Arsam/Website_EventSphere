import { getAvatarGradient, getInitials } from '../teamHelpers';

interface Props {
  name: string;
  username?: string;
  seed: string; // member id: the same member always gets the same color
  className?: string; // size and shape, for example "size-16 text-xl"
}

// Round-square avatar with the member's initials
export default function MemberAvatar({ name, username, seed, className = 'size-12 text-base' }: Props) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-2xl bg-linear-to-br font-bold text-white shadow-lg shadow-brand-950/20 ${getAvatarGradient(seed)} ${className}`}
    >
      {getInitials(name, username)}
    </span>
  );
}
