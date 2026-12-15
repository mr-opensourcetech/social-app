import {useMemo, useState} from 'react'
import {Pressable, View} from 'react-native'
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg'
import {Trans, useLingui} from '@lingui/react/macro'

import {atoms as a, useBreakpoints, useTheme} from '#/alf'
import {CircleCheck_Stroke2_Corner0_Rounded as CircleCheckIcon} from '#/components/icons/Circle'
import {Text} from '#/components/Typography'

export type PlanetId =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'pluto'

interface PlanetConfig {
  id: PlanetId
  name: string
  width: number
  height: number
}

export const SOLAR_SYSTEM_PLANETS: readonly PlanetConfig[] = [
  {id: 'mercury', name: 'Mercury', width: 22, height: 22},
  {id: 'venus', name: 'Venus', width: 28, height: 28},
  {id: 'earth', name: 'Earth', width: 32, height: 32},
  {id: 'mars', name: 'Mars', width: 26, height: 26},
  {id: 'jupiter', name: 'Jupiter', width: 46, height: 46},
  {id: 'saturn', name: 'Saturn', width: 58, height: 40},
  {id: 'uranus', name: 'Uranus', width: 36, height: 36},
  {id: 'neptune', name: 'Neptune', width: 34, height: 34},
  {id: 'pluto', name: 'Pluto', width: 18, height: 18},
] as const

function shufflePlanets(
  planets: readonly PlanetConfig[],
): readonly PlanetConfig[] {
  const shuffled = [...planets]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

const STARS = [
  {left: '6%', top: '16%', size: 2, opacity: 0.6},
  {left: '17%', top: '76%', size: 1.5, opacity: 0.45},
  {left: '29%', top: '18%', size: 2, opacity: 0.55},
  {left: '41%', top: '82%', size: 1.5, opacity: 0.4},
  {left: '53%', top: '14%', size: 2, opacity: 0.65},
  {left: '67%', top: '78%', size: 1.5, opacity: 0.5},
  {left: '79%', top: '20%', size: 2, opacity: 0.55},
  {left: '91%', top: '72%', size: 1.5, opacity: 0.45},
] as const

function PlanetSvg({planet}: {planet: PlanetConfig}) {
  const {id, width, height} = planet

  switch (id) {
    case 'mercury':
      return (
        <Svg width={width} height={height} viewBox="0 0 32 32">
          <Defs>
            <RadialGradient id="mercuryGrad" cx="35%" cy="30%" r="70%">
              <Stop offset="0%" stopColor="#D6CFC7" />
              <Stop offset="65%" stopColor="#9B928A" />
              <Stop offset="100%" stopColor="#5C554F" />
            </RadialGradient>
          </Defs>
          <Circle cx="16" cy="16" r="14" fill="url(#mercuryGrad)" />
          <Circle cx="11" cy="12" r="2.6" fill="#776F68" opacity={0.65} />
          <Circle cx="20" cy="19" r="3.2" fill="#6D655E" opacity={0.55} />
          <Circle cx="18" cy="10" r="1.7" fill="#7B736C" opacity={0.6} />
          <Circle cx="12" cy="21" r="1.5" fill="#6A625B" opacity={0.5} />
        </Svg>
      )

    case 'venus':
      return (
        <Svg width={width} height={height} viewBox="0 0 36 36">
          <Defs>
            <RadialGradient id="venusGrad" cx="35%" cy="30%" r="70%">
              <Stop offset="0%" stopColor="#FCE7B2" />
              <Stop offset="55%" stopColor="#E5B869" />
              <Stop offset="100%" stopColor="#A97332" />
            </RadialGradient>
            <ClipPath id="venusClip">
              <Circle cx="18" cy="18" r="16" />
            </ClipPath>
          </Defs>
          <Circle cx="18" cy="18" r="16" fill="url(#venusGrad)" />
          <G clipPath="url(#venusClip)" opacity={0.45}>
            <Path
              d="M0 11 Q12 8 24 12 T38 11"
              stroke="#FFF3D1"
              strokeWidth="3"
              fill="none"
            />
            <Path
              d="M0 20 Q14 24 26 19 T38 21"
              stroke="#C98D3F"
              strokeWidth="3.5"
              fill="none"
            />
            <Path
              d="M0 27 Q12 25 24 28 T38 26"
              stroke="#F7D896"
              strokeWidth="2.5"
              fill="none"
            />
          </G>
        </Svg>
      )

    case 'earth':
      return (
        <Svg width={width} height={height} viewBox="0 0 40 40">
          <Defs>
            <RadialGradient id="earthOcean" cx="35%" cy="30%" r="70%">
              <Stop offset="0%" stopColor="#48A6FF" />
              <Stop offset="60%" stopColor="#1B6CE5" />
              <Stop offset="100%" stopColor="#0C3B8E" />
            </RadialGradient>
            <ClipPath id="earthClip">
              <Circle cx="20" cy="20" r="18" />
            </ClipPath>
          </Defs>
          <Circle cx="20" cy="20" r="18" fill="url(#earthOcean)" />
          <G clipPath="url(#earthClip)">
            <Path
              d="M7 11 C11 8 16 10 17 14 C18 17 14 19 15 23 C16 26 13 30 10 29 C7 27 8 23 6 19 C5 16 5 13 7 11 Z"
              fill="#35C467"
            />
            <Path
              d="M23 9 C27 8 33 11 34 16 C35 20 31 24 28 28 C26 30 23 28 23 24 C23 20 20 18 21 14 C21 11 22 10 23 9 Z"
              fill="#2DB55D"
            />
            <Path
              d="M17 6 C20 5 24 5 27 6 C24 8 20 8 17 6 Z"
              fill="#E8F4FF"
              opacity={0.9}
            />
            <Ellipse
              cx="15"
              cy="15"
              rx="6"
              ry="1.6"
              fill="#FFFFFF"
              opacity={0.65}
            />
            <Ellipse
              cx="26"
              cy="24"
              rx="5.5"
              ry="1.5"
              fill="#FFFFFF"
              opacity={0.6}
            />
          </G>
        </Svg>
      )

    case 'mars':
      return (
        <Svg width={width} height={height} viewBox="0 0 36 36">
          <Defs>
            <RadialGradient id="marsGrad" cx="35%" cy="30%" r="70%">
              <Stop offset="0%" stopColor="#F28A5B" />
              <Stop offset="60%" stopColor="#D4522E" />
              <Stop offset="100%" stopColor="#852914" />
            </RadialGradient>
            <ClipPath id="marsClip">
              <Circle cx="18" cy="18" r="16" />
            </ClipPath>
          </Defs>
          <Circle cx="18" cy="18" r="16" fill="url(#marsGrad)" />
          <G clipPath="url(#marsClip)">
            <Ellipse
              cx="18"
              cy="4"
              rx="6"
              ry="2.5"
              fill="#FBECE4"
              opacity={0.85}
            />
            <Path
              d="M9 17 C13 14 19 16 21 20 C22 23 17 25 13 24 C9 23 7 20 9 17 Z"
              fill="#9C3419"
              opacity={0.45}
            />
            <Circle cx="24" cy="14" r="2.8" fill="#A83A1D" opacity={0.4} />
          </G>
        </Svg>
      )

    case 'jupiter':
      return (
        <Svg width={width} height={height} viewBox="0 0 56 56">
          <Defs>
            <RadialGradient id="jupiterGrad" cx="35%" cy="30%" r="70%">
              <Stop offset="0%" stopColor="#F7E4C8" />
              <Stop offset="65%" stopColor="#D6A573" />
              <Stop offset="100%" stopColor="#8B5C36" />
            </RadialGradient>
            <ClipPath id="jupiterClip">
              <Circle cx="28" cy="28" r="26" />
            </ClipPath>
          </Defs>
          <Circle cx="28" cy="28" r="26" fill="url(#jupiterGrad)" />
          <G clipPath="url(#jupiterClip)">
            <Path
              d="M0 12 H56"
              stroke="#C57D4C"
              strokeWidth="5"
              opacity={0.7}
            />
            <Path
              d="M0 20 H56"
              stroke="#F8ECD9"
              strokeWidth="4.5"
              opacity={0.75}
            />
            <Path
              d="M0 27 H56"
              stroke="#B66A3E"
              strokeWidth="5.5"
              opacity={0.7}
            />
            <Path
              d="M0 36 H56"
              stroke="#E9CFAF"
              strokeWidth="4.5"
              opacity={0.75}
            />
            <Path
              d="M0 44 H56"
              stroke="#A6613A"
              strokeWidth="5"
              opacity={0.65}
            />
            <Ellipse
              cx="35"
              cy="33"
              rx="6.5"
              ry="4"
              fill="#C84B2B"
              opacity={0.9}
            />
          </G>
        </Svg>
      )

    case 'saturn':
      return (
        <Svg width={width} height={height} viewBox="0 0 76 52">
          <Defs>
            <RadialGradient id="saturnGrad" cx="35%" cy="30%" r="70%">
              <Stop offset="0%" stopColor="#FBF0C9" />
              <Stop offset="65%" stopColor="#DEB874" />
              <Stop offset="100%" stopColor="#9A763D" />
            </RadialGradient>
            <LinearGradient id="saturnRing" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#F5DFB0" stopOpacity="0.9" />
              <Stop offset="50%" stopColor="#C9A260" stopOpacity="0.85" />
              <Stop offset="100%" stopColor="#EBD099" stopOpacity="0.85" />
            </LinearGradient>
            <ClipPath id="saturnClip">
              <Circle cx="38" cy="26" r="18" />
            </ClipPath>
          </Defs>
          <Ellipse
            cx="38"
            cy="26"
            rx="34"
            ry="9.5"
            transform="rotate(-16 38 26)"
            fill="none"
            stroke="url(#saturnRing)"
            strokeWidth="5.5"
            opacity={0.85}
          />
          <Circle cx="38" cy="26" r="18" fill="url(#saturnGrad)" />
          <G clipPath="url(#saturnClip)" opacity={0.45}>
            <Path d="M18 20 H58" stroke="#C59B56" strokeWidth="3.5" />
            <Path d="M18 28 H58" stroke="#FFF4D6" strokeWidth="3" />
            <Path d="M18 35 H58" stroke="#B68B46" strokeWidth="3" />
          </G>
          <Path
            d="M7 35 C20 39 54 30 69 17"
            fill="none"
            stroke="url(#saturnRing)"
            strokeWidth="5.5"
            strokeLinecap="round"
            opacity={0.95}
          />
        </Svg>
      )

    case 'uranus':
      return (
        <Svg width={width} height={height} viewBox="0 0 46 46">
          <Defs>
            <RadialGradient id="uranusGrad" cx="35%" cy="30%" r="70%">
              <Stop offset="0%" stopColor="#C6F7FA" />
              <Stop offset="65%" stopColor="#7ADCE5" />
              <Stop offset="100%" stopColor="#3B98A8" />
            </RadialGradient>
          </Defs>
          <Ellipse
            cx="23"
            cy="23"
            rx="7"
            ry="20"
            transform="rotate(20 23 23)"
            fill="none"
            stroke="#BEEFF4"
            strokeWidth="1.8"
            opacity={0.65}
          />
          <Circle cx="23" cy="23" r="14" fill="url(#uranusGrad)" />
        </Svg>
      )

    case 'neptune':
      return (
        <Svg width={width} height={height} viewBox="0 0 44 44">
          <Defs>
            <RadialGradient id="neptuneGrad" cx="35%" cy="30%" r="70%">
              <Stop offset="0%" stopColor="#6B93FF" />
              <Stop offset="60%" stopColor="#3158D6" />
              <Stop offset="100%" stopColor="#162A7A" />
            </RadialGradient>
            <ClipPath id="neptuneClip">
              <Circle cx="22" cy="22" r="18" />
            </ClipPath>
          </Defs>
          <Circle cx="22" cy="22" r="18" fill="url(#neptuneGrad)" />
          <G clipPath="url(#neptuneClip)" opacity={0.55}>
            <Path
              d="M2 15 Q16 12 30 16 T44 15"
              stroke="#97B5FF"
              strokeWidth="2.5"
              fill="none"
            />
            <Path
              d="M2 27 Q18 30 32 25 T44 27"
              stroke="#203B9E"
              strokeWidth="3"
              fill="none"
            />
          </G>
        </Svg>
      )

    case 'pluto':
      return (
        <Svg width={width} height={height} viewBox="0 0 28 28">
          <Defs>
            <RadialGradient id="plutoGrad" cx="35%" cy="30%" r="70%">
              <Stop offset="0%" stopColor="#E6D8C7" />
              <Stop offset="65%" stopColor="#B8A28B" />
              <Stop offset="100%" stopColor="#72604E" />
            </RadialGradient>
          </Defs>
          <Circle cx="14" cy="14" r="12" fill="url(#plutoGrad)" />
          <Path
            d="M14 19 C11 16.5 9.5 14 11 12.2 C12.1 11 13.5 11.7 14 12.8 C14.5 11.7 15.9 11 17 12.2 C18.5 14 17 16.5 14 19 Z"
            fill="#F3EAE0"
            opacity={0.75}
          />
        </Svg>
      )
  }
}

export function PlanetHumanTest({
  isVerified,
  isInvalid,
  disabled,
  onVerifiedChange,
}: {
  isVerified: boolean
  isInvalid?: boolean
  disabled?: boolean
  onVerifiedChange: (verified: boolean) => void
}) {
  const t = useTheme()
  const {t: l} = useLingui()
  const {gtMobile} = useBreakpoints()
  const planets = useMemo(() => shufflePlanets(SOLAR_SYSTEM_PLANETS), [])
  const [selectedPlanetId, setSelectedPlanetId] = useState<PlanetId | null>(
    null,
  )
  const [hoveredPlanetId, setHoveredPlanetId] = useState<PlanetId | null>(null)

  const selectedPlanet = planets.find(p => p.id === selectedPlanetId)
  const hasWrongSelection =
    selectedPlanetId !== null && selectedPlanetId !== 'earth'

  const handleSelect = (planet: PlanetConfig) => {
    if (disabled) return
    setSelectedPlanetId(planet.id)
    onVerifiedChange(planet.id === 'earth')
  }

  return (
    <View testID="planetHumanTest" style={[a.gap_xs]}>
      <View style={[a.flex_row, a.align_center, a.justify_between, a.gap_sm]}>
        <Text style={[a.text_sm, a.font_semi_bold, t.atoms.text_contrast_high]}>
          <Trans>Human verification</Trans>
        </Text>
        {isVerified && (
          <View
            testID="planetHumanTestVerifiedBadge"
            style={[a.flex_row, a.align_center, a.gap_xs]}>
            <CircleCheckIcon
              size="xs"
              style={{color: t.palette.positive_500}}
            />
            <Text
              style={[
                a.text_xs,
                a.font_semi_bold,
                {color: t.palette.positive_500},
              ]}>
              <Trans>Verified</Trans>
            </Text>
          </View>
        )}
      </View>

      <Text style={[a.text_sm, t.atoms.text_contrast_medium]}>
        <Trans>Select Earth from the 9 planets in the lineup to sign in.</Trans>
      </Text>

      <View
        style={[
          a.rounded_md,
          a.border,
          a.overflow_hidden,
          a.relative,
          a.px_sm,
          a.py_md,
          {
            backgroundColor: '#0B1026',
            borderColor: isVerified
              ? t.palette.positive_500
              : isInvalid || hasWrongSelection
                ? t.palette.negative_500
                : t.atoms.border_contrast_medium.borderColor,
            borderWidth: isVerified || isInvalid || hasWrongSelection ? 1.5 : 1,
          },
        ]}>
        {STARS.map((star, index) => (
          <View
            key={index}
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              borderRadius: star.size,
              backgroundColor: '#FFFFFF',
              opacity: star.opacity,
            }}
          />
        ))}

        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={l`Solar system lineup with 9 planets`}
          accessibilityHint={l`Select Earth from the lineup to pass human verification`}
          style={[
            a.flex_row,
            a.align_center,
            gtMobile
              ? [a.justify_between, a.flex_nowrap]
              : [a.justify_center, a.flex_wrap, a.gap_xs],
          ]}>
          {planets.map((planet, index) => {
            const isSelected = selectedPlanetId === planet.id
            const isHovered = hoveredPlanetId === planet.id
            const isCorrectPick = isSelected && planet.id === 'earth'
            const isWrongPick = isSelected && planet.id !== 'earth'

            return (
              <Pressable
                key={planet.id}
                testID={`planetOption-${planet.id}`}
                accessibilityRole="radio"
                accessibilityLabel={l`Planet ${index + 1} of 9`}
                accessibilityHint={l`Select this planet if you believe it is Earth`}
                accessibilityState={{selected: isSelected, checked: isSelected}}
                disabled={disabled}
                onPress={() => handleSelect(planet)}
                onHoverIn={() => setHoveredPlanetId(planet.id)}
                onHoverOut={() =>
                  setHoveredPlanetId(prev => (prev === planet.id ? null : prev))
                }
                style={({pressed}) => [
                  a.align_center,
                  a.justify_center,
                  a.rounded_full,
                  {
                    padding: 4,
                    borderWidth: 2,
                    borderColor: isCorrectPick
                      ? '#34D399'
                      : isWrongPick
                        ? '#F87171'
                        : isHovered
                          ? 'rgba(255, 255, 255, 0.45)'
                          : 'transparent',
                    backgroundColor: isCorrectPick
                      ? 'rgba(52, 211, 153, 0.18)'
                      : isWrongPick
                        ? 'rgba(248, 113, 113, 0.18)'
                        : isHovered
                          ? 'rgba(255, 255, 255, 0.08)'
                          : 'transparent',
                    transform: [{scale: pressed ? 0.94 : isHovered ? 1.1 : 1}],
                    opacity: disabled ? 0.6 : 1,
                  },
                ]}>
                <PlanetSvg planet={planet} />
              </Pressable>
            )
          })}
        </View>
      </View>

      {isVerified ? (
        <Text
          testID="planetHumanTestSuccess"
          style={[a.text_xs, {color: t.palette.positive_500}]}>
          <Trans>Earth selected — human check complete.</Trans>
        </Text>
      ) : hasWrongSelection && selectedPlanet ? (
        <Text
          testID="planetHumanTestError"
          accessibilityRole="alert"
          style={[a.text_xs, {color: t.palette.negative_500}]}>
          <Trans>
            That&apos;s {selectedPlanet.name}. Pick Earth to continue.
          </Trans>
        </Text>
      ) : isInvalid ? (
        <Text
          testID="planetHumanTestError"
          accessibilityRole="alert"
          style={[a.text_xs, {color: t.palette.negative_500}]}>
          <Trans>Please complete the human test by selecting Earth.</Trans>
        </Text>
      ) : null}
    </View>
  )
}
