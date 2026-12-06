import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

import type { AiClipProps } from './AiClip';

/**
 * Example free-mode component. Host renders use a private per-job source file
 * with the same default export and props: { brief, params, script, seed }.
 */
export default function FreeClip(props: AiClipProps) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const shots = props.script?.shots ?? [];
  const durationSec = props.params?.durationSec ?? 10;
  const totalFrames = Math.max(1, Math.round(durationSec * fps));
  const shotLen = shots.length === 0 ? totalFrames : totalFrames / shots.length;
  const index = shots.length === 0 ? -1 : Math.min(shots.length - 1, Math.floor(frame / shotLen));
  const shot = index >= 0 ? shots[index] : null;
  const local = index >= 0 ? frame - Math.floor(index * shotLen) : frame;
  const opacity = interpolate(local, [0, 8, Math.max(9, fps - 8), fps], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#141210',
        color: '#f5efe6',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ width: width * 0.8, textAlign: 'center', opacity }}>
        <div style={{ fontSize: height * 0.055, fontWeight: 700, lineHeight: 1.25 }}>
          {shot?.copy ?? props.brief ?? ''}
        </div>
        {shot?.caption ? (
          <div style={{ marginTop: height * 0.03, fontSize: height * 0.032, opacity: 0.75 }}>
            {shot.caption}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
}
