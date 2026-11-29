/** Official transparent artwork at its intrinsic aspect ratio. */
export function DesunLogo({ dark = false, size = 26 }: { dark?: boolean; size?: number }) {
  return <img className={'desun-logo' + (dark ? ' desun-logo--on-dark' : '')}
    src="/desun-logo.png" width={586} height={117} alt="DESUN Solar Power"
    style={{ height: size, width: "auto" }} dir="ltr" draggable={false} />;
}
