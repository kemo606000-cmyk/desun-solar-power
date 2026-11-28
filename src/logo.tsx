export function DesunLogo({
  dark = false,
  size = 26,
}: {
  dark?: boolean;
  size?: number;
}) {
  const width = size * 5.01;

  return (
    <img
      src="/desun-logo.png"
      width={width}
      height={size}
      alt="DESUN Solar Power Egypt"
      style={{
        display: "block",
        width: `${width}px`,
        height: `${size}px`,
        objectFit: "contain",
        objectPosition: "left center",
      }}
      draggable={false}
    />
  );
}