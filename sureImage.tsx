// A picture that has another go if it hasn't appeared after a moment, or if it fails to load.
// While testing in Expo Go the pictures come over Wi-Fi from the computer as they're needed, and now and then one
// doesn't arrive (or doesn't get drawn). A fresh try nearly always fixes it. In the finished app the pictures are
// built in, so the retry rarely has anything to do.
import React, { useEffect, useRef, useState } from 'react';
import { Image } from 'react-native';
import type { ImageProps } from 'react-native';

const TRIES = 4; // after this many fresh tries, leave the last one to finish in its own time

export function SureImage(props: ImageProps) {
  const { source, onLoad, onError } = props;
  const [tries, setTries] = useState(0);
  const loaded = useRef(false);

  // a different picture starts afresh
  useEffect(() => setTries(0), [source]);

  // not drawn after 2 seconds (then 3, 4, 5)? Start it again with a brand new image view
  useEffect(() => {
    loaded.current = false;
    if (tries >= TRIES) return;
    const t = setTimeout(() => {
      if (!loaded.current) setTries((n) => n + 1);
    }, 2000 + tries * 1000);
    return () => clearTimeout(t);
  }, [tries, source]);

  return (
    <Image
      key={tries}
      {...props}
      onLoad={(e) => {
        loaded.current = true;
        onLoad?.(e);
      }}
      onError={(e) => {
        onError?.(e);
        if (tries < TRIES) setTries((n) => n + 1);
      }}
    />
  );
}
