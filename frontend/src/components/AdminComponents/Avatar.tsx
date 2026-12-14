const sizes = {
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-16 w-16 text-lg",
};

const gradients = [
  "from-indigo-500 to-violet-500",
  "from-emerald-500 to-teal-500",
  "from-orange-500 to-amber-500",
  "from-sky-500 to-blue-500",
  "from-pink-500 to-rose-500",
];

export default function Avatar({
  name,
  photoUrl,
  size = "md",
}: {
  name: string;
  photoUrl?: string;
  size?: keyof typeof sizes;
}) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const gradient = gradients[name.charCodeAt(0) % gradients.length];

  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={initials}
        className={`${sizes[size]} shrink-0 rounded-full object-cover ring-2 ring-white`}
      />
    );
  }

  return (
    <div
      className={`${sizes[size]} shrink-0 rounded-full bg-linear-to-br ${gradient} font-semibold text-white flex items-center justify-center`}
    >
      {initials || "?"}
    </div>
  );
}