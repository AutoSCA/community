export function Avatar({ name, src }: { name: string; src?: string }) {
  return src ? <img className="avatar" src={src} alt="" /> : <span className="avatar avatar--fallback" aria-hidden="true">{name.slice(0, 1)}</span>;
}
