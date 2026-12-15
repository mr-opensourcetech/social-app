import {Pressable, View} from 'react-native'
import {Trans, useLingui} from '@lingui/react/macro'
import {useNavigation, useNavigationState} from '@react-navigation/native'

import {getCurrentRoute} from '#/lib/routes/helpers'
import {type NavigationProp} from '#/lib/routes/types'
import {
  FOR_YOU_TOPICS,
  type ForYouTopicId,
  useForYouTopics,
} from '#/state/shell/for-you-topics'
import {useSetSelectedFeed} from '#/state/shell/selected-feed'
import {atoms as a, useLayoutBreakpoints, useTheme} from '#/alf'
import {Button, ButtonText} from '#/components/Button'
import {Check_Stroke2_Corner0_Rounded as CheckIcon} from '#/components/icons/Check'
import {Sparkle_Stroke2_Corner0_Rounded as SparkleIcon} from '#/components/icons/Sparkle'
import {TimesLarge_Stroke2_Corner0_Rounded as TimesIcon} from '#/components/icons/TimesLarge'
import * as Menu from '#/components/Menu'
import {Text} from '#/components/Typography'

export function LeftNavForYouTopics() {
  const t = useTheme()
  const {t: l} = useLingui()
  const {selectedTopics, toggleTopic, clearTopics, isTopicSelected} =
    useForYouTopics()
  const setSelectedFeed = useSetSelectedFeed()
  const navigation = useNavigation<NavigationProp>()
  const routeName = useNavigationState(state =>
    state ? getCurrentRoute(state).name : 'Home',
  )

  const handlePressTopic = (topicId: ForYouTopicId) => {
    toggleTopic(topicId)
    setSelectedFeed('for-you')
    if (routeName !== 'Home') {
      navigation.navigate('Home')
    }
  }

  return (
    <View
      testID="leftNavForYouTopics"
      style={[
        a.mt_lg,
        a.pt_md,
        a.px_md,
        a.gap_sm,
        a.border_t,
        t.atoms.border_contrast_low,
      ]}>
      <View style={[a.flex_row, a.align_center, a.justify_between, a.gap_xs]}>
        <View style={[a.flex_row, a.align_center, a.gap_xs]}>
          <SparkleIcon size="xs" style={{color: t.palette.primary_500}} />
          <Text style={[a.text_sm, a.font_bold, t.atoms.text]}>
            <Trans>For You Topics</Trans>
          </Text>
        </View>
        {selectedTopics.length > 0 && (
          <Pressable
            testID="leftNavForYouTopicsReset"
            accessibilityRole="button"
            accessibilityLabel={l`Clear selected topics`}
            accessibilityHint=""
            onPress={() => {
              clearTopics()
              setSelectedFeed('for-you')
            }}
            style={({pressed}) => [
              a.px_xs,
              a.py_2xs,
              a.rounded_xs,
              pressed && t.atoms.bg_contrast_25,
            ]}>
            <Text
              style={[
                a.text_xs,
                a.font_semi_bold,
                {color: t.palette.primary_500},
              ]}>
              <Trans>Reset</Trans>
            </Text>
          </Pressable>
        )}
      </View>

      <Text style={[a.text_xs, a.leading_snug, t.atoms.text_contrast_medium]}>
        {selectedTopics.length === 0 ? (
          <Trans>Pick topics to customize your For You feed.</Trans>
        ) : (
          <Trans>
            Filtering For You by {selectedTopics.length}{' '}
            {selectedTopics.length === 1 ? 'topic' : 'topics'}.
          </Trans>
        )}
      </Text>

      <View style={[a.flex_row, a.flex_wrap, {gap: 6}, a.pt_2xs]}>
        {FOR_YOU_TOPICS.map(topic => {
          const active = isTopicSelected(topic.id)
          return (
            <Pressable
              key={topic.id}
              testID={`forYouTopic-${topic.id}`}
              accessibilityRole="button"
              accessibilityState={{selected: active}}
              accessibilityLabel={
                active
                  ? l`Remove ${topic.label} from For You feed`
                  : l`Add ${topic.label} to For You feed`
              }
              accessibilityHint=""
              onPress={() => handlePressTopic(topic.id)}
              style={({pressed}) => [
                a.flex_row,
                a.align_center,
                a.rounded_full,
                a.border,
                a.transition_color,
                {
                  gap: 4,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                },
                active
                  ? {
                      backgroundColor: t.palette.primary_500,
                      borderColor: t.palette.primary_500,
                    }
                  : [
                      pressed ? t.atoms.bg_contrast_50 : t.atoms.bg_contrast_25,
                      t.atoms.border_contrast_low,
                    ],
              ]}>
              {active && (
                <CheckIcon size="xs" style={{color: t.palette.white}} />
              )}
              <Text
                style={[
                  a.text_xs,
                  active ? a.font_semi_bold : a.font_medium,
                  active
                    ? {color: t.palette.white}
                    : t.atoms.text_contrast_high,
                ]}>
                {topic.label}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

export function LeftNavForYouTopicsMinimal() {
  const t = useTheme()
  const {t: l} = useLingui()
  const {selectedTopics, toggleTopic, clearTopics, isTopicSelected} =
    useForYouTopics()
  const setSelectedFeed = useSetSelectedFeed()
  const navigation = useNavigation<NavigationProp>()
  const routeName = useNavigationState(state =>
    state ? getCurrentRoute(state).name : 'Home',
  )

  const handlePressTopic = (topicId: ForYouTopicId) => {
    toggleTopic(topicId)
    setSelectedFeed('for-you')
    if (routeName !== 'Home') {
      navigation.navigate('Home')
    }
  }

  return (
    <View style={[a.pt_md, a.align_center]}>
      <Menu.Root>
        <Menu.Trigger label={l`Customize For You topics`}>
          {({props, state, control}) => {
            const active =
              selectedTopics.length > 0 ||
              state.hovered ||
              state.focused ||
              control.isOpen
            return (
              <Button
                testID="leftNavForYouTopicsMinimalBtn"
                label={props.accessibilityLabel}
                {...props}
                style={[
                  a.rounded_full,
                  a.align_center,
                  a.justify_center,
                  a.border,
                  {width: 48, height: 48},
                  selectedTopics.length > 0
                    ? {
                        backgroundColor: t.palette.primary_500,
                        borderColor: t.palette.primary_500,
                      }
                    : [
                        active
                          ? t.atoms.bg_contrast_50
                          : t.atoms.bg_contrast_25,
                        t.atoms.border_contrast_low,
                      ],
                ]}>
                <SparkleIcon
                  size="md"
                  style={{
                    color:
                      selectedTopics.length > 0
                        ? t.palette.white
                        : t.palette.primary_500,
                  }}
                />
                {selectedTopics.length > 0 && (
                  <View
                    style={[
                      a.absolute,
                      a.rounded_full,
                      a.align_center,
                      a.justify_center,
                      {
                        top: -2,
                        right: -2,
                        minWidth: 18,
                        height: 18,
                        paddingHorizontal: 4,
                        backgroundColor: t.palette.white,
                        borderWidth: 1,
                        borderColor: t.palette.primary_500,
                      },
                    ]}>
                    <Text
                      style={[
                        a.text_2xs,
                        a.font_bold,
                        {color: t.palette.primary_500},
                      ]}>
                      {selectedTopics.length}
                    </Text>
                  </View>
                )}
              </Button>
            )
          }}
        </Menu.Trigger>
        <Menu.Outer>
          <Menu.Group>
            <Menu.LabelText>
              <Trans>For You Topics</Trans>
            </Menu.LabelText>
            {FOR_YOU_TOPICS.map(topic => {
              const selected = isTopicSelected(topic.id)
              return (
                <Menu.Item
                  key={topic.id}
                  label={topic.label}
                  onPress={() => handlePressTopic(topic.id)}>
                  <Menu.ItemText>{topic.label}</Menu.ItemText>
                  {selected && <Menu.ItemIcon icon={CheckIcon} />}
                </Menu.Item>
              )
            })}
          </Menu.Group>
          {selectedTopics.length > 0 && (
            <>
              <Menu.Divider />
              <Menu.Item
                label={l`Reset topics`}
                onPress={() => {
                  clearTopics()
                  setSelectedFeed('for-you')
                }}>
                <Menu.ItemText>
                  <Trans>Show all topics</Trans>
                </Menu.ItemText>
              </Menu.Item>
            </>
          )}
        </Menu.Outer>
      </Menu.Root>
    </View>
  )
}

export function ForYouActiveTopicsBar() {
  const t = useTheme()
  const {t: l} = useLingui()
  const {leftNavMinimal} = useLayoutBreakpoints()
  const {selectedTopics, toggleTopic, clearTopics, isTopicSelected} =
    useForYouTopics()

  // On viewports <= 1300px (where the full left sidebar is collapsed or hidden),
  // always display the full clickable topic picker at the top of the For You feed.
  if (leftNavMinimal) {
    return (
      <View
        testID="forYouActiveTopicsBar"
        style={[
          a.px_lg,
          a.py_md,
          a.border_b,
          t.atoms.border_contrast_low,
          t.atoms.bg_contrast_25,
          a.gap_sm,
        ]}>
        <View style={[a.flex_row, a.align_center, a.justify_between, a.gap_sm]}>
          <View style={[a.flex_row, a.align_center, a.gap_xs]}>
            <SparkleIcon size="xs" style={{color: t.palette.primary_500}} />
            <Text style={[a.text_sm, a.font_bold, t.atoms.text]}>
              <Trans>For You Topics</Trans>
            </Text>
          </View>
          {selectedTopics.length > 0 && (
            <Pressable
              testID="forYouTopicsBarReset"
              accessibilityRole="button"
              accessibilityLabel={l`Show all topics`}
              accessibilityHint=""
              onPress={clearTopics}>
              <Text
                style={[
                  a.text_xs,
                  a.font_semi_bold,
                  {color: t.palette.primary_500},
                ]}>
                <Trans>Reset</Trans>
              </Text>
            </Pressable>
          )}
        </View>
        <View style={[a.flex_row, a.flex_wrap, {gap: 6}]}>
          {FOR_YOU_TOPICS.map(topic => {
            const active = isTopicSelected(topic.id)
            return (
              <Pressable
                key={topic.id}
                testID={`forYouBarTopic-${topic.id}`}
                accessibilityRole="button"
                accessibilityState={{selected: active}}
                accessibilityLabel={
                  active
                    ? l`Remove ${topic.label} from For You feed`
                    : l`Add ${topic.label} to For You feed`
                }
                accessibilityHint=""
                onPress={() => toggleTopic(topic.id)}
                style={({pressed}) => [
                  a.flex_row,
                  a.align_center,
                  a.rounded_full,
                  a.border,
                  {
                    gap: 4,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                  },
                  active
                    ? {
                        backgroundColor: t.palette.primary_500,
                        borderColor: t.palette.primary_500,
                      }
                    : [
                        pressed ? t.atoms.bg_contrast_50 : t.atoms.bg,
                        t.atoms.border_contrast_low,
                      ],
                ]}>
                {active && (
                  <CheckIcon size="xs" style={{color: t.palette.white}} />
                )}
                <Text
                  style={[
                    a.text_xs,
                    active ? a.font_semi_bold : a.font_medium,
                    active
                      ? {color: t.palette.white}
                      : t.atoms.text_contrast_high,
                  ]}>
                  {topic.label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </View>
    )
  }

  if (selectedTopics.length === 0) {
    return null
  }

  const activeItems = FOR_YOU_TOPICS.filter(topic =>
    selectedTopics.includes(topic.id),
  )

  return (
    <View
      testID="forYouActiveTopicsBar"
      style={[
        a.px_lg,
        a.py_sm,
        a.border_b,
        t.atoms.border_contrast_low,
        t.atoms.bg_contrast_25,
        a.flex_row,
        a.align_center,
        a.justify_between,
        a.flex_wrap,
        a.gap_sm,
      ]}>
      <View style={[a.flex_row, a.align_center, a.flex_wrap, {gap: 6}]}>
        <Text
          style={[a.text_xs, a.font_semi_bold, t.atoms.text_contrast_medium]}>
          <Trans>For You topics:</Trans>
        </Text>
        {activeItems.map(topic => (
          <Pressable
            key={topic.id}
            accessibilityRole="button"
            accessibilityLabel={l`Remove ${topic.label} filter`}
            accessibilityHint=""
            onPress={() => toggleTopic(topic.id)}
            style={[
              a.flex_row,
              a.align_center,
              a.rounded_full,
              {
                gap: 4,
                paddingHorizontal: 9,
                paddingVertical: 3,
                backgroundColor: t.palette.primary_500,
              },
            ]}>
            <Text
              style={[a.text_xs, a.font_semi_bold, {color: t.palette.white}]}>
              {topic.label}
            </Text>
            <TimesIcon size="xs" style={{color: t.palette.white}} />
          </Pressable>
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={l`Show all topics`}
        accessibilityHint=""
        onPress={clearTopics}>
        <Text
          style={[a.text_xs, a.font_semi_bold, {color: t.palette.primary_500}]}>
          <Trans>Show all</Trans>
        </Text>
      </Pressable>
    </View>
  )
}

export function ForYouEmptyState() {
  const t = useTheme()
  const {t: l} = useLingui()
  const {clearTopics} = useForYouTopics()

  return (
    <View style={[a.p_2xl, a.align_center, a.gap_md]}>
      <Text style={[a.text_md, a.font_bold, a.text_center, t.atoms.text]}>
        <Trans>No posts match your selected topics yet</Trans>
      </Text>
      <Text
        style={[
          a.text_sm,
          a.text_center,
          a.leading_snug,
          t.atoms.text_contrast_medium,
          {maxWidth: 320},
        ]}>
        <Trans>
          Try selecting additional topics on the left, or reset your filter to
          see all posts in For You.
        </Trans>
      </Text>
      <Button
        label={l`Show all topics`}
        color="primary"
        size="small"
        onPress={clearTopics}>
        <ButtonText>
          <Trans>Show all topics</Trans>
        </ButtonText>
      </Button>
    </View>
  )
}
