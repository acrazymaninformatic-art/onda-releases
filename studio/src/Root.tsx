import { Composition } from 'remotion'
import { Hero, HERO } from './scenes/Hero'
import { Sources, SOURCES } from './scenes/Sources'
import { Colors, COLORS } from './scenes/Colors'
import { Windows, WINDOWS } from './scenes/Windows'

export const Root = () => (
  <>
    <Composition id="hero" component={Hero} durationInFrames={HERO.frames} fps={30} width={HERO.width} height={HERO.height} />
    <Composition id="sources" component={Sources} durationInFrames={SOURCES.frames} fps={30} width={SOURCES.width} height={SOURCES.height} />
    <Composition id="colors" component={Colors} durationInFrames={COLORS.frames} fps={30} width={COLORS.width} height={COLORS.height} />
    <Composition id="windows" component={Windows} durationInFrames={WINDOWS.frames} fps={30} width={WINDOWS.width} height={WINDOWS.height} />
  </>
)
