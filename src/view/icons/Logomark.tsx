import Svg, {Path, type PathProps, type SvgProps} from 'react-native-svg'

import {usePalette} from '#/lib/hooks/usePalette'

const ratio = 57 / 64

export function Logomark({
  fill,
  ...rest
}: {fill?: PathProps['fill']} & SvgProps) {
  const pal = usePalette('default')
  // @ts-expect-error it's fiiiiine
  const size = parseInt(rest.width || 32)

  return (
    <Svg
      fill="none"
      viewBox="0 0 64 57"
      {...rest}
      width={size}
      height={Number(size) * ratio}>
      <Path
        fill={fill || pal.text.color}
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16 51H49C56.73 51 62 45.63 62 38.8C62 32.35 57.15 27.08 50.85 26.52C49.6 14.3 41.65 6 31.5 6C21.8 6 13.8 13.25 12.6 22.65C6.6 23.65 2 28.9 2 35.3C2 43.95 8.27 51 16 51ZM32 19Q34.2 28.8 44 31Q34.2 33.2 32 43Q29.8 33.2 20 31Q29.8 28.8 32 19Z"
      />
    </Svg>
  )
}
