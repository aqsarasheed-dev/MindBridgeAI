import React from 'react';

import Svg, {
  Rect,
  Path,
  Ellipse,
  Circle,
  G,
} from 'react-native-svg';

interface Props {
  size?: number;
  showBackground?: boolean;
}

export default function BrandLogo({
  size = 150,
  showBackground = true,
}: Props) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 180 165"
    >
      {showBackground && (
        <Rect
          x={10}
          y={5}
          width={160}
          height={155}
          rx={46}
          fill="#B2ADE2"
        />
      )}

      {/* Ground shadow */}
      <Ellipse
        cx={90}
        cy={142}
        rx={40}
        ry={5}
        fill="#9690C5"
        opacity={0.4}
      />

      {/* Brain character */}
      <G
        stroke="#51455E"
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Arms and legs */}
        <Path
          d="M54 108 Q37 122 30 105
             M126 105 Q143 99 145 78
             M70 118 L65 138 H54
             M108 118 L114 138 H125"
          fill="none"
        />

        {/* Brain outline */}
        <Path
          d="M90 38
             C75 20 53 31 50 46
             C29 47 26 73 39 83
             C28 105 52 121 70 115
             C78 129 94 124 99 117
             C118 127 139 110 135 94
             C154 77 143 54 129 50
             C124 29 102 26 90 38Z"
          fill="#F3C6C9"
        />

        {/* Brain folds */}
        <Path
          d="M90 38 Q80 53 91 65
             M50 46 Q70 43 71 59
             M39 83 Q50 68 63 73
             M129 50 Q108 47 109 63
             M135 94 Q124 81 115 85
             M70 115 Q64 102 76 98
             M99 117 Q108 103 98 98"
          fill="none"
        />

        {/* Smile */}
        <Path
          d="M80 87 Q90 98 101 87"
          fill="none"
        />
      </G>

      {/* Eyes */}
      <Ellipse
        cx={73}
        cy={78}
        rx={4}
        ry={6}
        fill="#51455E"
      />

      <Ellipse
        cx={108}
        cy={78}
        rx={4}
        ry={6}
        fill="#51455E"
      />

      {/* Blushing cheeks */}
      <Ellipse
        cx={62}
        cy={89}
        rx={8}
        ry={4}
        fill="#E69BA6"
      />

      <Ellipse
        cx={118}
        cy={89}
        rx={8}
        ry={4}
        fill="#E69BA6"
      />

      {/* Decorative sparkles */}
      <Path
        d="M147 21 V39 M138 30 H156
           M29 23 V35 M23 29 H35"
        stroke="#FFF8DE"
        strokeWidth={4}
        strokeLinecap="round"
      />

      <Circle
        cx={152}
        cy={52}
        r={4}
        fill="#F9DF9E"
      />
    </Svg>
  );
}