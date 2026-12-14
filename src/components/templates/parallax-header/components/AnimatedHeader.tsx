import { Animated, StyleSheet, useWindowDimensions, View } from 'react-native';
import React from 'react';
import type { AnimatedHeaderProps } from '../types';

export const AnimatedHeader = ({
  HeaderComponent,
  headerImage,
  imageHeight,
  translateYUp,
  translateYDown,
  scale,
  imageStyle,
  OverlayHeaderContent,
}: AnimatedHeaderProps) => {
  const { width } = useWindowDimensions();
  const translateY = translateYDown as Animated.AnimatedInterpolation<string | number>;
  const opacity = translateY.interpolate({
    inputRange: [-imageHeight * 0.3, 0, imageHeight * 0.3],
    outputRange: [0, 1, 0],
    extrapolate: 'clamp',
  });

  const headerOpacity = translateY.interpolate({
    inputRange: [0, 100],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <View
      style={[
        styles.imgContainer,
        {
          marginTop: -imageHeight * 4,
          paddingTop: imageHeight * 4,
        },
      ]}
    >
      {HeaderComponent ? (
        <>
          {headerImage ? (
            <View
              style={[
                {
                  height: imageHeight,
                  width: width * 1.2,
                  position: 'relative',
                  overflow: 'hidden',
                },
                imageStyle,
              ]}
            >
              <Animated.Image
                source={headerImage}
                style={[
                  { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
                  {
                    transform: [
                      { scale: scale },
                      { translateY: translateYUp },
                      { translateY: translateYDown },
                    ],
                  },
                ]}
              />
              {HeaderComponent}
            </View>
          ) : (
            <>
              <Animated.View
                style={[
                  { height: imageHeight, width },
                  {
                    transform: [
                      { scale },
                      { translateY: translateYUp },
                      { translateY: translateYDown },
                    ],
                    opacity: headerOpacity,
                  },
                ]}
              >
                {HeaderComponent}

                {/*
                   <Animated.View
            style={[
              {
                position: "absolute",
                bottom: 0,

                width: "100%",
              },
            ]}
          >
            <Animated.View style={[{}]}>{OverlayHeaderContent}</Animated.View>
          </Animated.View> */}
              </Animated.View>

              <Animated.View
                style={[
                  {
                    position: 'absolute',
                    bottom: 0,

                    width: '100%',
                  },
                ]}
              >
                <Animated.View
                  style={[
                    {
                      opacity,
                    },
                  ]}
                >
                  {OverlayHeaderContent}
                </Animated.View>
              </Animated.View>
            </>
          )}
        </>
      ) : (
        <Animated.Image
          source={headerImage}
          style={[
            { height: imageHeight, width: width * 1.2 },
            {
              transform: [{ scale }, { translateY: translateYUp }, { translateY: translateYDown }],
            },
            imageStyle,
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  imgContainer: {
    alignItems: 'center',
    overflow: 'hidden',
  },
  overlayContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    pointerEvents: 'box-none', // allows scroll under overlay
  },
});
